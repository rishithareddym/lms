/* Code judge: compiles and runs submitted code in a temp dir with time/output limits.
   Never throws: every failure becomes a verdict object. NOT a hardened sandbox — see README. */
'use strict';
const { spawn, spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const WIN = process.platform === 'win32';
const LIM = { outBytes: 64 * 1024, errBytes: 4 * 1024, compileMs: 25000, codeBytes: 64 * 1024, totalMs: 40000 };
const SAFE_ENV = {
  PATH: process.env.PATH || '',
  SystemRoot: process.env.SystemRoot || '',
  TEMP: os.tmpdir(),
  TMP: os.tmpdir(),
  HOME: os.tmpdir(),
  LANG: 'en_US.UTF-8',
  JAVA_TOOL_OPTIONS: '-Xshare:auto'
};
const CMD = {};
const PYWRAP = "import sys\ntry:\n import resource;resource.setrlimit(resource.RLIMIT_AS,(805306368,805306368))\nexcept Exception:\n pass\nimport runpy\nrunpy.run_path('main.py',run_name='__main__')";

function probe(cands, args, match) {
  for (const c of cands) {
    try {
      const r = spawnSync(c, args, { timeout: 2000, encoding: 'utf8', windowsHide: true });
      const o = (r.stdout || '') + (r.stderr || '');
      if (!r.error && r.status === 0 && (!match || match.test(o))) return c;
    } catch (e) {}
  }
  return null;
}

function detect() {
  CMD.java = probe(['java'], ['-version']);
  CMD.javac = probe(['javac'], ['-version']);
  CMD.javacViaJava = false;
  if (!CMD.javac && CMD.java) {
    try {
      const r = spawnSync(CMD.java, ['--list-modules'], { timeout: 8000, encoding: 'utf8', windowsHide: true });
      if (/jdk\.compiler/.test(r.stdout || '')) CMD.javacViaJava = true;
    } catch (e) {}
  }
  CMD.python = probe(['python3', 'python', 'py'], ['--version'], /Python 3/);
  CMD.gcc = probe(['gcc'], ['--version']);
  CMD.gpp = probe(['g++'], ['--version']);
  CMD.node = process.execPath || probe(['node'], ['--version']);
  CMD.go = probe(['go'], ['version']);
  CMD.rust = probe(['rustc'], ['--version']);
  return health();
}

function health() {
  return {
    JAVA: !!(CMD.java && (CMD.javac || CMD.javacViaJava)),
    PYTHON: !!CMD.python,
    C: !!CMD.gcc,
    CPP: !!CMD.gpp,
    JAVASCRIPT: !!CMD.node,
    GO: !!CMD.go,
    RUST: !!CMD.rust,
    SQL: false,
    MYSQL: false,
    POSTGRESQL: false,
    TYPESCRIPT: false
  };
}

const MISSING = {
  JAVA: 'Java (JDK 17+) is not installed on the server',
  PYTHON: 'Python 3 is not installed on the server',
  C: 'GCC is not installed on the server',
  CPP: 'G++ is not installed on the server',
  JAVASCRIPT: 'Node.js runtime is not available',
  TYPESCRIPT: 'TypeScript compiler is not installed on the server',
  GO: 'Go compiler is not installed on the server',
  RUST: 'Rust compiler is not installed on the server',
  SQL: 'SQL sandbox execution is not enabled on this server (use Python, Java, C, C++, or JavaScript)',
  MYSQL: 'MySQL sandbox execution is not enabled on this server',
  POSTGRESQL: 'PostgreSQL sandbox execution is not enabled on this server'
};

function runProc(cmd, args, { cwd, input = '', timeoutMs }) {
  return new Promise(res => {
    const out = [], err = [];
    let oL = 0, eL = 0, timedOut = false, over = false, done = false, p;
    const t0 = Date.now();
    const finish = o => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      res(Object.assign({
        stdout: Buffer.concat(out).toString('utf8'),
        stderr: Buffer.concat(err).toString('utf8'),
        timedOut,
        over,
        ms: Date.now() - t0
      }, o));
    };
    const kill = () => {
      try { p && p.kill('SIGKILL'); } catch (e) {}
      setTimeout(() => finish({ code: null, signal: 'SIGKILL' }), 1500);
    };
    const timer = setTimeout(() => { timedOut = true; kill(); }, timeoutMs);
    try {
      p = spawn(cmd, args, { cwd, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, env: SAFE_ENV, shell: false });
    } catch (e) {
      return finish({ error: e.message });
    }
    p.stdout.on('data', d => {
      oL += d.length;
      if (oL > LIM.outBytes) { if (!over) { over = true; kill(); } return; }
      out.push(d);
    });
    p.stderr.on('data', d => { if (eL <= LIM.errBytes) err.push(d); eL += d.length; });
    p.on('error', e => finish({ error: e.code === 'ENOENT' ? 'not-installed' : String(e.message) }));
    p.on('close', (code, signal) => finish({ code, signal }));
    p.stdin.on('error', () => {});
    try { p.stdin.end(input); } catch (e) {}
  });
}

/* output comparison: ignores trailing spaces/blank lines; decimals must have same digits and match within 1 unit of last digit */
const DEC = /^-?\d+\.(\d+)$/;
function same(actual, expected) {
  const A = String(actual).replace(/\r/g, '').split('\n').map(l => l.trimEnd());
  const E = String(expected).replace(/\r/g, '').split('\n').map(l => l.trimEnd());
  while (A.length && A[A.length - 1] === '') A.pop();
  while (E.length && E[E.length - 1] === '') E.pop();
  if (A.length !== E.length) return false;
  for (let i = 0; i < E.length; i++) {
    const a = A[i].trim().split(/\s+/), e = E[i].trim().split(/\s+/);
    if (a.length !== e.length) return false;
    for (let j = 0; j < e.length; j++) {
      if (a[j] === e[j]) continue;
      const me = DEC.exec(e[j]), ma = DEC.exec(a[j]);
      if (me && ma && me[1].length === ma[1].length && Math.abs(parseFloat(a[j]) - parseFloat(e[j])) <= Math.pow(10, -me[1].length) * 1.0001) continue;
      return false;
    }
  }
  return true;
}
const clean = (s, dir) => String(s || '').split(dir).join('').replace(/\r/g, '').slice(0, 2000).trim();

let active = 0;
const waiters = [];
const MAXC = Math.max(2, Math.min(8, os.cpus().length));
const MAXQ = 400;
const acquire = () => new Promise(r => { if (active < MAXC) { active++; r(); } else waiters.push(r); });
const release = () => { const n = waiters.shift(); if (n) n(); else active--; };

async function judge({ lang, code, tests, timeLimitMs = 2000, keepOut = false, keepOutCount = 0 }) {
  if (!(lang in MISSING)) return { status: 'SYSTEM', system: 'Unsupported language' };
  if (!health()[lang]) return { status: 'SYSTEM', system: MISSING[lang] };
  if (typeof code !== 'string' || !code.trim()) return { status: 'CE', compileError: 'Your code is empty.' };
  if (Buffer.byteLength(code) > LIM.codeBytes) return { status: 'CE', compileError: 'Code is too large (max 64 KB).' };
  if (waiters.length >= MAXQ) return { status: 'SYSTEM', system: 'The judge is very busy right now — please try again in a few seconds' };
  await acquire();
  let dir;
  try {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bmsce-judge-'));
    let file, compile = null, runCmd, runArgs, tl = timeLimitMs;
    if (lang === 'JAVA') {
      const m = /public\s+(?:final\s+|abstract\s+)*class\s+([A-Za-z_]\w*)/.exec(code), cls = m ? m[1] : 'Main';
      file = cls + '.java';
      tl = Math.max(timeLimitMs * 2, 4000);
      compile = CMD.javac
        ? [CMD.javac, ['-encoding', 'UTF-8', '-nowarn', file]]
        : [CMD.java, ['-m', 'jdk.compiler/com.sun.tools.javac.Main', '-encoding', 'UTF-8', '-nowarn', file]];
      runCmd = CMD.java;
      runArgs = ['-Xmx256m', '-Xss64m', '-XX:+UseSerialGC', '-XX:TieredStopAtLevel=1', cls];
    } else if (lang === 'PYTHON') {
      file = 'main.py';
      tl = Math.max(timeLimitMs * 2, 4000);
      runCmd = CMD.python;
      runArgs = WIN ? ['main.py'] : ['-c', PYWRAP];
    } else if (lang === 'JAVASCRIPT') {
      file = 'main.js';
      tl = Math.max(timeLimitMs * 2, 4000);
      runCmd = CMD.node;
      runArgs = ['--max-old-space-size=256', 'main.js'];
    } else if (lang === 'GO') {
      const ex = path.join(dir, WIN ? 'main.exe' : 'main');
      file = 'main.go';
      compile = [CMD.go, ['build', '-o', ex, file]];
      runCmd = ex;
      runArgs = [];
    } else if (lang === 'RUST') {
      const ex = path.join(dir, WIN ? 'main.exe' : 'main');
      file = 'main.rs';
      compile = [CMD.rust, ['-O', '-o', ex, file]];
      runCmd = ex;
      runArgs = [];
    } else {
      const ex = path.join(dir, WIN ? 'main.exe' : 'main');
      file = lang === 'C' ? 'main.c' : 'main.cpp';
      compile = lang === 'C' ? [CMD.gcc, ['-O2', '-o', ex, file, '-lm']] : [CMD.gpp, ['-O2', '-std=c++17', '-o', ex, file]];
      if (WIN) { runCmd = ex; runArgs = []; }
      else { runCmd = '/bin/sh'; runArgs = ['-c', 'ulimit -v 786432 2>/dev/null; exec "$0"', ex]; }
    }
    fs.writeFileSync(path.join(dir, file), code, 'utf8');
    if (compile) {
      const c = await runProc(compile[0], compile[1], { cwd: dir, timeoutMs: LIM.compileMs });
      if (c.error === 'not-installed') return { status: 'SYSTEM', system: MISSING[lang] };
      if (c.timedOut) return { status: 'CE', compileError: 'Compilation timed out.' };
      if (c.code !== 0) return { status: 'CE', compileError: clean(c.stderr || c.stdout || c.error || 'Compilation failed', dir + path.sep) || 'Compilation failed' };
    }
    const res = [];
    const t0 = Date.now();
    let tles = 0;
    for (let idx = 0; idx < tests.length; idx++) {
      const t = tests[idx];
      if (tles >= 2 || Date.now() - t0 > LIM.totalMs) {
        res.push({ v: 'TLE', ms: 0, msg: 'Judge time budget exceeded' });
        continue;
      }
      const r = await runProc(runCmd, runArgs, { cwd: dir, input: t.input, timeoutMs: tl });
      if (r.error === 'not-installed') return { status: 'SYSTEM', system: MISSING[lang] };
      if (r.timedOut) { tles++; res.push({ v: 'TLE', ms: r.ms, msg: 'Time limit exceeded' }); }
      else if (r.over) res.push({ v: 'OLE', ms: r.ms, msg: 'Output limit exceeded' });
      else if (r.error) res.push({ v: 'RE', ms: r.ms, msg: 'Could not run program' });
      else if (r.code !== 0) res.push({ v: 'RE', ms: r.ms, msg: clean(r.stderr, dir + path.sep).split('\n').filter(Boolean).slice(0, 6).join('\n') || ('Exited with code ' + r.code) });
      else res.push({ v: same(r.stdout, t.expected) ? 'AC' : 'WA', ms: r.ms });
      if (keepOut || idx < keepOutCount) {
        const l = res[res.length - 1];
        l.out = r.stdout.slice(0, 8000);
        l.err = clean(r.stderr, dir + path.sep);
      }
    }
    return { status: 'ok', tests: res };
  } catch (e) {
    return { status: 'SYSTEM', system: 'Judge error: ' + String(e && e.message || e).slice(0, 200) };
  } finally {
    release();
    if (dir) fs.rm(dir, { recursive: true, force: true }, () => {});
  }
}

module.exports = { detect, health, judge, same, runProc, CMD };

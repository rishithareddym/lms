'use strict';
/* BMSCE LMS backend — zero dependencies. Needs Node 22.13+ (built-in SQLite). Run: node server.js */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { db, tx, hashPw, checkPw, seed } = require('./db');
const J = require('./judge');
const starters = require('./starters');

const ready = seed();
const HEALTH = J.detect();
const PORT = +process.env.PORT || 3000, ROOT = path.join(__dirname, '..'), now = () => Date.now();
const REQUIRE_SEB = process.env.REQUIRE_SEB === '1';
function isSebReq(req) {
  const ua = String(req.headers['user-agent'] || '');
  return /\bSEB\b/i.test(ua) || Boolean(req.headers['x-safeexambrowser-requesthash'] || req.headers['x-safeexambrowser-configkeyhash']);
}
function checkSeb(req) {
  if (REQUIRE_SEB && !isSebReq(req)) bad(403, 'Safe Exam Browser is required for this exam. Open it using the .seb config file.');
}
function sebPlist(startUrl) {
  const escXml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>originatorVersion</key><string>SEB_3.7.0</string>
  <key>startURL</key><string>${escXml(startUrl)}</string>
  <key>browserViewMode</key><integer>1</integer>
  <key>mainBrowserWindowWidth</key><string>100%</string>
  <key>mainBrowserWindowHeight</key><string>100%</string>
  <key>enableBrowserWindowToolbar</key><false/>
  <key>hideBrowserWindowToolbar</key><true/>
  <key>showTaskBar</key><false/>
  <key>showReloadButton</key><true/>
  <key>allowQuit</key><true/>
  <key>ignoreExitKeys</key><false/>
  <key>allowDeveloperConsole</key><false/>
  <key>allowScreenCapture</key><false/>
  <key>enablePrivateClipboard</key><true/>
  <key>allowDictionaryLookup</key><false/>
  <key>allowSpellCheck</key><false/>
  <key>sendBrowserExamKey</key><true/>
  <key>examSessionClearCookiesOnStart</key><false/>
  <key>allowPreferencesWindow</key><false/>
</dict>
</plist>`;
}
const TRUST_PROXY = process.env.TRUST_PROXY === '1';

class HttpErr extends Error { constructor(c, m) { super(m); this.c = c; } }
const bad = (c, m) => { throw new HttpErr(c, m); };
const send = (res, code, obj) => {
  if (res.headersSent || res.writableEnded) return;
  const b = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(b);
};

const LABEL = { tab: 'Tab switch', blur: 'Window blur', paste: 'Paste attempt', fs: 'Fullscreen exit', rightclick: 'Right click', screenrec: 'Screen recording started', finish: 'Contest finished' };
const LANGS = starters.LANGS;

const readBody = req => new Promise((ok, no) => {
  let n = 0; const ch = [];
  req.on('data', d => { n += d.length; if (n > 300 * 1024) { no(new HttpErr(413, 'Request too large')); req.destroy(); return; } ch.push(d); });
  req.on('end', () => {
    if (!ch.length) return ok({});
    try { const b = JSON.parse(Buffer.concat(ch).toString('utf8')); ok(b && typeof b === 'object' ? b : {}); }
    catch (e) { no(new HttpErr(400, 'Invalid JSON')); }
  });
  req.on('error', () => no(new HttpErr(400, 'Bad request')));
});

const clientIp = req => TRUST_PROXY ? String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim() : req.socket.remoteAddress;
const userFrom = req => {
  const m = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || '');
  return m ? db.prepare('SELECT u.id,u.name,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires_at>?').get(m[1], now()) || null : null;
};

const fails = new Map();
function throttle(key) { const f = fails.get(key); if (f && f.n >= 8 && now() - f.t < 10 * 60e3) bad(429, 'Too many failed attempts. Try again in a few minutes.'); }
const failed = key => { const f = fails.get(key); fails.set(key, { n: (f && now() - f.t < 10 * 60e3 ? f.n : 0) + 1, t: now() }); };

/* ---- contest helpers ---- */
const parseInfo = raw => { try { return JSON.parse(raw || '{}'); } catch (e) { return {}; } };
const getContest = id => db.prepare('SELECT * FROM contests WHERE id=?').get(id) || bad(404, 'Contest not found');
const getAttempt = (uid, cid) => db.prepare('SELECT * FROM attempts WHERE user_id=? AND contest_id=?').get(uid, cid);
function sync(a, c) {
  if (a && a.status === 'live' && now() >= a.started_at + c.duration_ms) {
    db.prepare("UPDATE attempts SET status='done',finished_at=? WHERE id=?").run(a.started_at + c.duration_ms, a.id);
    a.status = 'done';
  }
  return a;
}
const scoreOf = (a, cid) => a.score_override != null ? a.score_override : 100 * db.prepare("SELECT COUNT(DISTINCT problem_id) n FROM submissions WHERE user_id=? AND contest_id=? AND verdict='Accepted'").get(a.user_id, cid).n;
const rankOf = (a, cid) => {
  const mine = scoreOf(a, cid);
  let r = 1;
  for (const o of db.prepare('SELECT * FROM attempts WHERE contest_id=? AND user_id<>?').all(cid, a.user_id)) {
    if (scoreOf(o, cid) > mine) r++;
  }
  return r;
};
function integrity(a) {
  const c = { tab: 0, blur: 0, paste: 0, fs: 0 };
  if (a) for (const r of db.prepare('SELECT type,COUNT(*) n FROM events WHERE attempt_id=? GROUP BY type').all(a.id)) if (r.type in c) c[r.type] = r.n;
  return { pct: Math.max(0, 100 - c.tab * 5 - c.blur * 2 - c.paste * 5 - c.fs * 5), counts: c };
}
function myStats(uid, cid) {
  const o = {};
  for (const r of db.prepare("SELECT problem_id,COUNT(*) n,MAX(passed) best,MAX(verdict='Accepted') ok,MAX(total) total FROM submissions WHERE user_id=? AND contest_id=? GROUP BY problem_id").all(uid, cid)) {
    o[r.problem_id] = { attempts: r.n, best: r.best, total: r.total, ok: !!r.ok };
  }
  for (const r of db.prepare('SELECT problem_id,verdict FROM submissions WHERE id IN(SELECT MAX(id) FROM submissions WHERE user_id=? AND contest_id=? GROUP BY problem_id)').all(uid, cid)) {
    if (o[r.problem_id]) o[r.problem_id].verdict = o[r.problem_id].ok ? 'Accepted' : r.verdict;
  }
  return o;
}

function detail(u, cid) {
  const c = getContest(cid), a = sync(getAttempt(u.id, cid), c), live = !!a && a.status === 'live', my = myStats(u.id, cid);
  const info = parseInfo(c.info_json);
  const probs = db.prepare('SELECT * FROM problems WHERE contest_id=? ORDER BY ord').all(cid).map(p => {
    const cnt = k => db.prepare('SELECT COUNT(*) n FROM tests WHERE contest_id=? AND problem_id=? AND kind=?').get(cid, p.id, k).n;
    const o = {
      id: p.id,
      title: p.title,
      level: p.level,
      points: p.points,
      timeLimitMs: p.time_limit_ms || 2000,
      memoryMb: p.memory_mb || 256,
      sampleCount: cnt('sample'),
      hiddenCount: cnt('hidden'),
      my: my[p.id] || null
    };
    if (live) {
      let meta = {};
      try { meta = JSON.parse(p.meta_json || '{}'); } catch (e) {}
      const sRows = db.prepare("SELECT input,expected,explanation FROM tests WHERE contest_id=? AND problem_id=? AND kind='sample' ORDER BY idx").all(cid, p.id);
      const examples = meta.examples || sRows.map(t => ({ input: t.input.replace(/\n+$/, ''), output: t.expected, explanation: t.explanation || '' }));
      Object.assign(o, {
        summary: meta.summary || p.description,
        description: p.description,
        blocks: meta.blocks || null,
        inputFormat: p.input_fmt,
        outputFormat: p.output_fmt,
        constraints: p.constraints,
        input: p.input_fmt,
        output: p.output_fmt,
        examples,
        samples: sRows.map(t => ({ in: t.input.replace(/\n+$/, ''), out: t.expected })),
        starters: meta.starters || starters.generic()
      });
    }
    return o;
  });
  return {
    contest: {
      id: c.id,
      title: c.title,
      durationMs: c.duration_ms,
      maxSubs: c.max_subs,
      participants: c.participants,
      status: c.status,
      info
    },
    attempt: a ? { status: a.status, startedAt: a.started_at, timeLeftMs: a.status === 'live' ? Math.max(0, a.started_at + c.duration_ms - now()) : 0 } : null,
    problems: probs,
    score: a ? scoreOf(a, cid) : 0,
    rank: a ? rankOf(a, cid) : null,
    integrity: integrity(a),
    events: a ? db.prepare('SELECT type,note,created_at FROM events WHERE attempt_id=? ORDER BY id DESC LIMIT 60').all(a.id).map(e => ({ type: e.type, label: LABEL[e.type] || e.type, note: e.note || '—', at: e.created_at })) : []
  };
}

function liveCtx(u, cid, pid, body) {
  const c = getContest(cid), a = sync(getAttempt(u.id, cid), c);
  if (!a) bad(403, 'Enter the arena first');
  if (a.status !== 'live') bad(403, 'This contest has ended — the arena is locked');
  const p = db.prepare('SELECT * FROM problems WHERE contest_id=? AND id=?').get(cid, pid) || bad(404, 'Problem not found');
  const lang = String(body.language || '').toUpperCase();
  if (!LANGS.includes(lang)) bad(400, 'Choose a language');
  if (typeof body.code !== 'string') bad(400, 'Missing code');
  return { c, a, p, lang, code: body.code };
}

const testsOf = (cid, pid, kind) => db.prepare('SELECT input,expected FROM tests WHERE contest_id=? AND problem_id=? AND kind=? ORDER BY idx').all(cid, pid, kind);
const overall = ts => ts.every(t => t.v === 'AC') ? 'Accepted' : ts.some(t => t.v === 'RE') ? 'Runtime Error' : ts.some(t => t.v === 'TLE') ? 'Time Limit Exceeded' : ts.some(t => t.v === 'OLE') ? 'Output Limit Exceeded' : 'Wrong Answer';
const buildDetails = (sm, tests) => sm.map((t, i) => {
  const r = tests[i] || {};
  return {
    input: t.input.replace(/\n+$/, ''),
    expected: t.expected,
    actual: r.out || '',
    ok: r.v === 'AC',
    msg: r.v === 'AC' ? '' : (r.msg || '')
  };
});

const inflight = new Set();
async function exclusive(uid, fn) {
  if (inflight.has(uid)) bad(429, 'Your previous run is still in progress — please wait.');
  inflight.add(uid);
  try { return await fn(); } finally { inflight.delete(uid); }
}

/* ---- routes ---- */
const routes = [];
const R = (m, p, h, auth = true) => {
  const keys = [];
  const re = new RegExp('^' + p.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
  routes.push({ m, re, keys, h, auth });
};

R('GET', '/api/health', c => ({ ok: true, languages: J.detect(), node: process.version, sebRequired: REQUIRE_SEB, isSeb: isSebReq(c.req) }), false);
R('POST', '/api/auth/register', async c => {
  const b = c.body, name = String(b.name || '').trim().slice(0, 60), email = String(b.email || '').trim().toLowerCase(), pw = String(b.password || '');
  if (!name) bad(400, 'Enter your name');
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 120) bad(400, 'Enter a valid email address');
  if (pw.length < 6 || pw.length > 100) bad(400, 'Password must be 6–100 characters');
  if (db.prepare('SELECT 1 FROM users WHERE email=?').get(email)) bad(409, 'An account with this email already exists');
  const h = await hashPw(pw), r = db.prepare('INSERT INTO users(name,email,salt,hash,created_at) VALUES(?,?,?,?,?)').run(name, email, h.salt, h.hash, now());
  return session(Number(r.lastInsertRowid), name, email);
}, false);

R('POST', '/api/auth/login', async c => {
  const email = String(c.body.email || '').trim().toLowerCase(), pw = String(c.body.password || ''), key = clientIp(c.req) + '|' + email;
  throttle(key);
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if (!u || !(await checkPw(pw, u.salt, u.hash))) { failed(key); bad(401, 'Incorrect email or password'); }
  fails.delete(key);
  return session(u.id, u.name, u.email);
}, false);

function session(id, name, email) {
  const t = crypto.randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires_at<?').run(now());
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(t, id, now() + 7 * 864e5);
  return { token: t, user: { id, name, email } };
}

R('POST', '/api/auth/logout', c => { db.prepare('DELETE FROM sessions WHERE token=?').run(c.req.headers.authorization.slice(7)); return { ok: true }; });
R('GET', '/api/me', c => ({ user: c.u }));

R('GET', '/api/contests', c => ({
  contests: db.prepare('SELECT * FROM contests ORDER BY rowid').all().map(x => {
    const a = sync(getAttempt(c.u.id, x.id), x);
    const info = parseInfo(x.info_json);
    return {
      id: x.id,
      title: x.title,
      participants: x.participants,
      durationMs: x.duration_ms,
      problems: db.prepare('SELECT COUNT(*) n FROM problems WHERE contest_id=?').get(x.id).n || (x.id === 'dummy' ? 5 : 0),
      status: x.status === 'archived' ? 'archived' : (x.status === 'ended' || (a && a.status === 'done')) ? 'ended' : 'live',
      attempt: a ? a.status : null,
      info
    };
  })
}));

R('GET', '/api/contests/:cid', c => detail(c.u, c.p.cid));

R('POST', '/api/contests/:cid/enter', c => {
  checkSeb(c.req);
  const ct = getContest(c.p.cid);
  if (ct.status === 'archived') bad(403, 'This contest is archived');
  const a = sync(getAttempt(c.u.id, ct.id), ct);
  if (a && a.status === 'done') bad(403, 'You have already finished this contest');
  if (!a) tx(() => {
    const r = db.prepare("INSERT INTO attempts(user_id,contest_id,status,started_at) VALUES(?,?,'live',?)").run(c.u.id, ct.id, now());
    db.prepare('INSERT INTO events(attempt_id,type,note,created_at) VALUES(?,?,?,?)').run(Number(r.lastInsertRowid), 'screenrec', '—', now());
  });
  return detail(c.u, ct.id);
});

R('POST', '/api/contests/:cid/finish', c => {
  const ct = getContest(c.p.cid), a = sync(getAttempt(c.u.id, ct.id), ct);
  if (a && a.status === 'live') {
    db.prepare("UPDATE attempts SET status='done',finished_at=? WHERE id=?").run(now(), a.id);
    db.prepare('INSERT INTO events(attempt_id,type,note,created_at) VALUES(?,?,?,?)').run(a.id, 'finish', '—', now());
  }
  return detail(c.u, ct.id);
});

R('POST', '/api/contests/:cid/reset', c => {
  const ct = getContest(c.p.cid), a = getAttempt(c.u.id, ct.id);
  tx(() => {
    if (a) { db.prepare('DELETE FROM events WHERE attempt_id=?').run(a.id); db.prepare('DELETE FROM attempts WHERE id=?').run(a.id); }
    db.prepare('DELETE FROM submissions WHERE user_id=? AND contest_id=?').run(c.u.id, ct.id);
  });
  return detail(c.u, ct.id);
});

R('POST', '/api/contests/:cid/events', c => {
  const ct = getContest(c.p.cid), a = sync(getAttempt(c.u.id, ct.id), ct), t = String(c.body.type || '');
  if (!(t in LABEL) || t === 'finish' || t === 'screenrec') bad(400, 'Unknown event');
  if (a && a.status === 'live' && db.prepare('SELECT COUNT(*) n FROM events WHERE attempt_id=?').get(a.id).n < 400) {
    db.prepare('INSERT INTO events(attempt_id,type,note,created_at) VALUES(?,?,?,?)').run(a.id, t, String(c.body.note || '—').slice(0, 80), now());
  }
  return { ok: true };
});

R('POST', '/api/contests/:cid/problems/:pid/run', c => exclusive(c.u.id, async () => {
  checkSeb(c.req);
  const { p, lang, code } = liveCtx(c.u, c.p.cid, c.p.pid, c.body);
  const sm = testsOf(c.p.cid, p.id, 'sample');
  const r = await J.judge({ lang, code, tests: sm, timeLimitMs: p.time_limit_ms, keepOut: true });
  if (r.status === 'CE') return { verdict: 'Compilation Error', compileError: r.compileError };
  if (r.status === 'SYSTEM') return { verdict: 'System Error', message: r.system };
  const bt = r.tests.find(t => t.v !== 'AC' && t.v !== 'WA');
  return {
    verdict: overall(r.tests),
    samples: r.tests.map(t => t.v === 'AC'),
    details: buildDetails(sm, r.tests),
    note: bt ? bt.msg : null,
    timeMs: Math.max(0, ...r.tests.map(t => t.ms))
  };
}));

R('POST', '/api/contests/:cid/problems/:pid/submit', c => exclusive(c.u.id, async () => {
  checkSeb(c.req);
  const { c: ct, p, lang, code } = liveCtx(c.u, c.p.cid, c.p.pid, c.body);
  if (db.prepare('SELECT COUNT(*) n FROM submissions WHERE user_id=? AND contest_id=? AND problem_id=?').get(c.u.id, ct.id, p.id).n >= ct.max_subs) {
    bad(429, 'Maximum ' + ct.max_subs + ' submissions reached for this problem');
  }
  const sm = testsOf(ct.id, p.id, 'sample'), hd = testsOf(ct.id, p.id, 'hidden');
  const r = await J.judge({ lang, code, tests: [...sm, ...hd], timeLimitMs: p.time_limit_ms, keepOutCount: sm.length });
  if (r.status === 'SYSTEM') return { verdict: 'System Error', message: r.system };
  const rec = (v, pass, tot, ms) => db.prepare('INSERT INTO submissions(user_id,contest_id,problem_id,language,code,verdict,passed,total,time_ms,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)').run(c.u.id, ct.id, p.id, lang, code, v, pass, tot, ms, now());
  const a = getAttempt(c.u.id, ct.id), out = extra => Object.assign({ my: myStats(c.u.id, ct.id)[p.id], score: scoreOf(a, ct.id), rank: rankOf(a, ct.id) }, extra);
  if (r.status === 'CE') {
    rec('Compilation Error', 0, sm.length + hd.length, 0);
    return out({ verdict: 'Compilation Error', compileError: r.compileError });
  }
  const ok = r.tests.map(t => t.v === 'AC'), v = overall(r.tests), pass = ok.filter(Boolean).length;
  const maxMs = Math.max(0, ...r.tests.map(t => t.ms));
  const bt = r.tests.find(t => t.v !== 'AC' && t.v !== 'WA');
  rec(v, pass, ok.length, maxMs);
  return out({
    verdict: v,
    passed: pass,
    total: ok.length,
    samples: ok.slice(0, sm.length),
    hidden: ok.slice(sm.length),
    details: buildDetails(sm, r.tests.slice(0, sm.length)),
    note: bt ? bt.msg : null,
    timeMs: maxMs
  });
}));

R('POST', '/api/contests/:cid/problems/:pid/custom', c => exclusive(c.u.id, async () => {
  const { lang, code } = liveCtx(c.u, c.p.cid, c.p.pid, c.body), input = String(c.body.input || '');
  if (input.length > 10000) bad(400, 'Custom input too long (max 10,000 characters)');
  const r = await J.judge({ lang, code, tests: [{ input: input.endsWith('\n') ? input : input + '\n', expected: '' }], timeLimitMs: 2000, keepOut: true });
  if (r.status === 'CE') return { verdict: 'Compilation Error', compileError: r.compileError };
  if (r.status === 'SYSTEM') return { verdict: 'System Error', message: r.system };
  const t = r.tests[0];
  return {
    verdict: t.v === 'AC' || t.v === 'WA' ? 'Ran' : t.v === 'TLE' ? 'Time Limit Exceeded' : t.v === 'OLE' ? 'Output Limit Exceeded' : 'Runtime Error',
    stdout: t.out || '',
    stderr: t.err || t.msg || '',
    timeMs: t.ms
  };
}));

R('GET', '/api/contests/:cid/history', c => {
  const ct = getContest(c.p.cid);
  const rows = db.prepare('SELECT s.id,s.problem_id,p.title,s.language,s.verdict,s.passed,s.total,s.time_ms,s.created_at FROM submissions s JOIN problems p ON p.contest_id=s.contest_id AND p.id=s.problem_id WHERE s.user_id=? AND s.contest_id=? ORDER BY s.id DESC LIMIT 100').all(c.u.id, ct.id);
  return { rows };
});

R('GET', '/api/contests/:cid/leaderboard', c => {
  const ct = getContest(c.p.cid), rows = db.prepare('SELECT a.*,u.name FROM attempts a JOIN users u ON u.id=a.user_id WHERE a.contest_id=?').all(ct.id).map(a => ({ name: a.name, score: scoreOf(a, ct.id), you: a.user_id === c.u.id, t: a.started_at || 0 })).sort((x, y) => y.score - x.score || x.t - y.t);
  let rank = 0, prev = null;
  const ranked = rows.map((r, i) => { if (r.score !== prev) { rank = i + 1; prev = r.score; } return { rank, name: r.name, score: r.score, you: r.you }; });
  const top = ranked.slice(0, 50);
  const me = ranked.find(r => r.you);
  if (me && !top.some(r => r.you)) top.push(me);
  return { rows: top };
});

R('GET', '/api/submissions', c => {
  const rows = db.prepare('SELECT s.id,s.contest_id,s.problem_id,p.title,ct.title contest,s.language,s.verdict,s.passed,s.total,s.time_ms,s.created_at FROM submissions s JOIN problems p ON p.contest_id=s.contest_id AND p.id=s.problem_id JOIN contests ct ON ct.id=s.contest_id WHERE s.user_id=? ORDER BY s.id DESC LIMIT 200').all(c.u.id);
  return { rows, total: rows.length, accepted: new Set(rows.filter(r => r.verdict === 'Accepted').map(r => r.contest_id + r.problem_id)).size };
});

R('GET', '/api/submissions/:id', c => db.prepare('SELECT id,language,code,verdict,passed,total FROM submissions WHERE id=? AND user_id=?').get(+c.p.id || 0, c.u.id) || bad(404, 'Submission not found'));

/* ---- http ---- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serveStatic(req, res) {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); return res.end(); }
  if (p === '/') p = '/index.html';
  const f = path.normalize(path.join(ROOT, p)), rel = path.relative(ROOT, f);
  if (rel.startsWith('..') || path.isAbsolute(rel) || rel.split(path.sep)[0] === 'server' || !MIME[path.extname(f)]) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end('Not found'); } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)], 'Cache-Control': 'no-cache' }); res.end(d); });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (req.method === 'GET' && url.pathname === '/api/seb-config') {
      const cid = (url.searchParams.get('contest') || '').replace(/[^a-zA-Z0-9_-]/g, '');
      const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
      const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost:' + PORT).split(',')[0].trim();
      const startUrl = cid ? `${proto}://${host}/#contest/${cid}` : `${proto}://${host}/#contests`;
      const xml = sebPlist(startUrl);
      res.writeHead(200, {
        'Content-Type': 'application/seb',
        'Content-Disposition': `attachment; filename="bmsce-lms-${cid || 'exam'}.seb"`,
        'Cache-Control': 'no-store'
      });
      return res.end(xml);
    }
    if (!url.pathname.startsWith('/api/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
      return serveStatic(req, res);
    }
    const rt = routes.find(r => r.m === req.method && r.re.test(url.pathname));
    if (!rt) { const any = routes.some(r => r.re.test(url.pathname)); return send(res, any ? 405 : 404, { error: any ? 'Method not allowed' : 'Not found' }); }
    const m = rt.re.exec(url.pathname), p = {};
    rt.keys.forEach((k, i) => p[k] = decodeURIComponent(m[i + 1]));
    let u = null;
    if (rt.auth) { u = userFrom(req); if (!u) return send(res, 401, { error: 'Please sign in' }); }
    const body = req.method === 'POST' ? await readBody(req) : {};
    const out = await rt.h({ req, res, u, p, body });
    send(res, 200, out);
  } catch (e) {
    if (e instanceof HttpErr) send(res, e.c, { error: e.message });
    else { console.error('[error]', req.method, req.url, e && e.stack || e); send(res, 500, { error: 'Something went wrong on the server. Please try again.' }); }
  }
});

server.requestTimeout = 180000;
server.headersTimeout = 20000;
server.keepAliveTimeout = 5000;
server.on('clientError', (e, s) => { try { s.end('HTTP/1.1 400 Bad Request\r\n\r\n'); } catch (x) {} });
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `\n  Port ${PORT} is already in use. Close the other server or run with PORT=3001.\n` : e); process.exit(1); });
process.on('uncaughtException', e => console.error('[uncaught]', e && e.stack || e));
process.on('unhandledRejection', e => console.error('[unhandled]', e && e.stack || e));
const bye = () => { server.close(() => { try { db.close(); } catch (e) {} process.exit(0); }); setTimeout(() => process.exit(0), 2000); };
process.on('SIGINT', bye);
process.on('SIGTERM', bye);

if (require.main === module) {
  ready.then(() => {
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`\n  BMSCE LMS running →  http://localhost:${PORT}\n  Demo login: rishitha@bmsce.ac.in / Student@123  (or sign up)\n  Languages ready:`, Object.entries(HEALTH).filter(([k]) => ['JAVA', 'PYTHON', 'C', 'CPP', 'JAVASCRIPT'].includes(k)).map(([k, v]) => `${k}:${v ? '✓' : '✗ not installed'}`).join('  '), '\n');
    });
  });
}

module.exports = { server, ready, HttpErr };

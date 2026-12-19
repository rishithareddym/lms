'use strict';
const path = require('path'), fs = require('fs'), crypto = require('crypto');
let DatabaseSync;
try { ({ DatabaseSync } = require('node:sqlite')); } catch (e) {
  console.error('\n  This server needs Node.js 22.13 or newer (it uses the built-in SQLite).\n  You have ' + process.version + '. Download the LTS from https://nodejs.org\n');
  process.exit(1);
}
const DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
fs.mkdirSync(DIR, { recursive: true });
const db = new DatabaseSync(process.env.LMS_DB || path.join(DIR, 'lms.db'));

db.exec(`PRAGMA journal_mode=WAL;PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v TEXT);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,salt TEXT,hash TEXT,created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER NOT NULL,expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS contests(id TEXT PRIMARY KEY,title TEXT,duration_ms INTEGER,max_subs INTEGER,participants INTEGER,status TEXT DEFAULT 'live',info_json TEXT);
CREATE TABLE IF NOT EXISTS problems(contest_id TEXT,id TEXT,ord INTEGER,title TEXT,level TEXT,points INTEGER,description TEXT,input_fmt TEXT,output_fmt TEXT,constraints TEXT,time_limit_ms INTEGER,memory_mb INTEGER DEFAULT 256,meta_json TEXT,PRIMARY KEY(contest_id,id));
CREATE TABLE IF NOT EXISTS tests(id INTEGER PRIMARY KEY,contest_id TEXT,problem_id TEXT,kind TEXT,idx INTEGER,input TEXT,expected TEXT,explanation TEXT);
CREATE INDEX IF NOT EXISTS ix_tests ON tests(contest_id,problem_id,kind,idx);
CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL,contest_id TEXT NOT NULL,status TEXT NOT NULL,started_at INTEGER,finished_at INTEGER,score_override INTEGER,UNIQUE(user_id,contest_id));
CREATE TABLE IF NOT EXISTS submissions(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL,contest_id TEXT NOT NULL,problem_id TEXT NOT NULL,language TEXT,code TEXT,verdict TEXT,passed INTEGER,total INTEGER,time_ms INTEGER,created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS ix_sub ON submissions(user_id,contest_id,problem_id);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,attempt_id INTEGER NOT NULL,type TEXT,note TEXT,created_at INTEGER NOT NULL);`);

// Safe migrations if an older lms.db existed
const addCol = (tbl, col, def) => { try { db.exec(`ALTER TABLE ${tbl} ADD COLUMN ${col} ${def}`); } catch (e) {} };
addCol('contests', 'info_json', 'TEXT');
addCol('problems', 'memory_mb', 'INTEGER DEFAULT 256');
addCol('problems', 'meta_json', 'TEXT');
addCol('tests', 'explanation', 'TEXT');

const tx = fn => {
  db.exec('BEGIN IMMEDIATE');
  try { const r = fn(); db.exec('COMMIT'); return r; }
  catch (e) { try { db.exec('ROLLBACK'); } catch (x) {} throw e; }
};
const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, (e, k) => e ? no(e) : ok(k.toString('hex'))));
const hashPw = async (pw, salt = crypto.randomBytes(16).toString('hex')) => ({ salt, hash: await scrypt(pw, salt) });
const hashPwSync = (pw, salt = crypto.randomBytes(16).toString('hex')) => ({ salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') });
const checkPw = async (pw, salt, hash) => {
  if (!salt || !hash) return false;
  const a = Buffer.from(await scrypt(pw, salt)), b = Buffer.from(hash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

function addMinsLabel(startTime, mins) {
  const m = /^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(String(startTime || '').trim());
  if (!m) return '';
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toLowerCase() === 'pm') h += 12;
  const total = h * 60 + parseInt(m[2], 10) + mins;
  const hh24 = Math.floor((total % 1440) / 60);
  const mm = total % 60;
  const ap = hh24 >= 12 ? 'pm' : 'am';
  const hh12 = (hh24 % 12) || 12;
  return String(hh12).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ' ' + ap;
}

function buildContestInfo(c) {
  const dt = c.date || '05 Dec 2026';
  const st = c.startTime || '09:00 am';
  const dur = c.durationMinutes || 120;
  const et = c.endTime || addMinsLabel(st, dur) || '11:00 am';
  const rct = c.regCloseTime || addMinsLabel(st, 30) || st;
  return {
    subtitle: c.subtitle || 'Competitive · Competitive Coding',
    description: c.description || c.title,
    dateLabel: `${dt}, ${st}`,
    date: dt,
    tags: c.tags || ['Course', 'Proctored', 'ICPC'],
    schedule: {
      starts: `${dt}, ${st}`,
      ends: `${dt}, ${et}`,
      regOpens: `${dt}, ${st}`,
      regCloses: `${dt}, ${rct}`
    },
    access: c.access || 'COURSE ONLY',
    proctoring: c.proctoring || 'BASIC',
    organizer: c.organizer || 'Admin',
    allowedLanguages: ['PYTHON', 'JAVA', 'C', 'CPP']
  };
}

function loadFolderContests() {
  const dir = path.join(__dirname, 'contests');
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'contest.json')));
  const out = [];
  for (const e of entries) {
    const cDir = path.join(dir, e.name);
    const cj = JSON.parse(fs.readFileSync(path.join(cDir, 'contest.json'), 'utf8'));
    const pDir = path.join(cDir, 'problems');
    const probs = [];
    if (fs.existsSync(pDir)) {
      const files = fs.readdirSync(pDir).filter(f => f.endsWith('.json')).sort();
      for (const f of files) {
        probs.push(JSON.parse(fs.readFileSync(path.join(pDir, f), 'utf8')));
      }
    }
    probs.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    out.push({ contest: cj, problems: probs });
  }
  return out;
}

const SEED_VERSION = '7';
async function seed() {
  const { PROBLEMS, refs, CONTEST } = require('./problems');
  const starters = require('./starters');
  const J = require('./judge');
  J.detect();

  const cur = (db.prepare('SELECT v FROM meta WHERE k=?').get('seed') || {}).v;
  const folders = loadFolderContests();
  // Ensure cie2 is seeded first so GET /api/contests has cie2 at index 0, cie1 at index 1, then cie3-ak, cie3-lv, dummy
  folders.sort((a, b) => {
    const ord = { cie2: 0, 'cie3-ak': 2, 'cie3-lv': 3 };
    return (ord[a.contest.id] ?? 9) - (ord[b.contest.id] ?? 9);
  });

  // Compute missing outputs via reference if any problem in folders uses reference
  for (const fc of folders) {
    for (const p of fc.problems) {
      if (p.reference && p.reference.code) {
        const allTests = [...(p.examples || []), ...(p.hidden || [])];
        const need = allTests.filter(t => t.output == null);
        if (need.length) {
          const r = await J.judge({ lang: (p.reference.language || 'PYTHON').toUpperCase(), code: p.reference.code, tests: need.map(t => ({ input: t.input.endsWith('\n') ? t.input : t.input + '\n', expected: '' })), timeLimitMs: p.timeLimitMs || 2000, keepOut: true });
          if (r.status === 'ok') need.forEach((t, i) => { t.output = (r.tests[i].out || '').trimEnd(); });
        }
      }
    }
  }

  if (cur !== SEED_VERSION) {
    tx(() => {
      db.exec('DELETE FROM tests;DELETE FROM problems;');
      const ic = db.prepare('INSERT OR REPLACE INTO contests(id,title,duration_ms,max_subs,participants,status,info_json) VALUES(?,?,?,?,?,?,?)');
      const ip = db.prepare('INSERT INTO problems(contest_id,id,ord,title,level,points,description,input_fmt,output_fmt,constraints,time_limit_ms,memory_mb,meta_json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
      const it = db.prepare('INSERT INTO tests(contest_id,problem_id,kind,idx,input,expected,explanation) VALUES(?,?,?,?,?,?,?)');

      const insertFolderContest = (fc) => {
        const c = fc.contest;
        const info = buildContestInfo(c);
        ic.run(c.id, c.title, (c.durationMinutes || 120) * 60000, c.maxSubmissions || 5, c.participants || 100, c.status || 'live', JSON.stringify(info));
        fc.problems.forEach((p, o) => {
          const stMap = p.starters || starters.forShape(p.starterShape || 'list');
          const exList = (p.examples || []).map(x => ({ input: String(x.input || ''), output: String(x.output || ''), explanation: x.explanation || '' }));
          const meta = {
            summary: p.summary || '',
            blocks: p.blocks || null,
            examples: exList,
            starters: stMap
          };
          const descText = p.summary || (p.blocks ? p.blocks.filter(b => b.k === 'md').map(b => b.text).join('\n\n') : '');
          ip.run(c.id, p.id, o, p.title, p.level || 'Beginner', p.points || 100, descText, p.inputFormat || '', p.outputFormat || '', p.constraints || '', p.timeLimitMs || 2000, p.memoryMb || 256, JSON.stringify(meta));
          exList.forEach((s, i) => it.run(c.id, p.id, 'sample', i, s.input.endsWith('\n') ? s.input : s.input + '\n', s.output, s.explanation || ''));
          (p.hidden || []).forEach((h, i) => {
            const hin = String(h.input || '');
            it.run(c.id, p.id, 'hidden', i, hin.endsWith('\n') ? hin : hin + '\n', String(h.output || ''), '');
          });
        });
      };

      const cie2 = folders.find(f => f.contest.id === 'cie2');
      if (cie2) insertFolderContest(cie2);

      // Seed CIE 1
      const cie1Info = buildContestInfo({
        id: 'cie1',
        title: CONTEST.title,
        date: '04 Nov 2026',
        startTime: '12:10 pm',
        endTime: '02:00 pm',
        regCloseTime: '12:40 pm',
        durationMinutes: 110,
        subtitle: 'Competitive · Competitive Coding',
        description: CONTEST.title,
        proctoring: 'STANDARD',
        access: 'COURSE ONLY'
      });
      ic.run(CONTEST.id, CONTEST.title, CONTEST.duration_ms, CONTEST.max_subs, CONTEST.participants, 'ended', JSON.stringify(cie1Info));
      const cie1Shapes = { A: 'list', B: 'list', C: 'queries', D: 'list', E: 'list', F: 'list' };
      PROBLEMS.forEach((p, o) => {
        const stMap = starters.forShape(cie1Shapes[p.id] || 'list');
        const exList = p.samples.map((s, idx) => ({ input: s[0], output: s[1], explanation: idx === 0 ? `Sample input produces:\n${s[1]}` : '' }));
        const meta = {
          summary: p.desc,
          blocks: [{ k: 'h', text: 'Description' }, { k: 'md', text: p.desc }],
          examples: exList,
          starters: stMap
        };
        ip.run(CONTEST.id, p.id, o, p.title, p.level, 100, p.desc, p.inp, p.out, p.con, 2000, 256, JSON.stringify(meta));
        p.samples.forEach((s, i) => it.run(CONTEST.id, p.id, 'sample', i, s[0] + '\n', s[1], exList[i].explanation));
        p.hidden.forEach((h, i) => it.run(CONTEST.id, p.id, 'hidden', i, h + '\n', refs[p.id](h), ''));
      });

      // Seed CIE 3 A-K and L-V (and any other folder contests)
      for (const fc of folders) {
        if (fc.contest.id !== 'cie2') insertFolderContest(fc);
      }

      // Seed Dummy
      const dummyInfo = buildContestInfo({
        id: 'dummy',
        title: 'CIE 1 Dummy',
        date: '22 Oct 2026',
        startTime: '09:50 am',
        endTime: '11:50 am',
        regCloseTime: '10:20 am',
        durationMinutes: 120,
        subtitle: 'Competitive · Competitive Coding',
        description: 'CIE 1 CCO',
        tags: ['Course', 'Code', 'Proctored', 'ICPC'],
        proctoring: 'BASIC',
        access: 'COURSE ONLY'
      });
      ic.run('dummy', 'CIE 1 Dummy', 7200000, 5, 0, 'archived', JSON.stringify(dummyInfo));

      db.prepare('INSERT OR REPLACE INTO meta VALUES(?,?)').run('seed', SEED_VERSION);
    });
  }

  const demoUsers = [
    ['Muddam Rishitha', 'rishitha@bmsce.ac.in', 'Student@123'],
    ['Student Demo', 'student@bmsce.ac.in', 'Student@123'],
    ['Admin BMSCE', 'admin@bmsce.ac.in', 'Admin@123']
  ];
  for (const [uname, uemail, upw] of demoUsers) {
    if (!db.prepare('SELECT 1 FROM users WHERE email=?').get(uemail)) {
      const h = hashPwSync(upw);
      db.prepare('INSERT INTO users(name,email,salt,hash,created_at) VALUES(?,?,?,?,?)').run(uname, uemail, h.salt, h.hash, Date.now());
    }
  }

  if (!db.prepare("SELECT 1 FROM users WHERE email LIKE '%@peer.local' LIMIT 1").get()) {
    const names = ['Kirti', 'Asif', 'Jahnavi', 'Neha Kumari', 'Makkena', 'Shaistha', 'Janani', 'Jayanth M M', 'Ananya R', 'Rohit S', 'Divya K', 'Karthik N', 'Sneha P', 'Vikram B', 'Pooja G', 'Arjun T', 'Meghana H', 'Sandeep L', 'Harsha V', 'Nikhil D', 'Priya M', 'Rahul C', 'Sahana J', 'Tejas A'];
    const sc1 = [600, 600, 500, 500, 500, 400, 400, 400, 400, 300, 300, 300, 300, 300, 200, 200, 200, 200, 200, 100, 100, 100, 0, 0];
    const sc4 = [400, 400, 400, 300, 300, 300, 300, 200, 200, 200, 200, 200, 200, 100, 100, 100, 100, 100, 100, 100, 0, 0, 0, 0];
    tx(() => names.forEach((n, i) => {
      const u = db.prepare('INSERT INTO users(name,email,created_at) VALUES(?,?,?)').run(n, 'peer' + i + '@peer.local', Date.now());
      const uid = Number(u.lastInsertRowid);
      db.prepare("INSERT INTO attempts(user_id,contest_id,status,started_at,finished_at,score_override) VALUES(?,?,?,?,?,?)").run(uid, 'cie1', 'done', 1, 2, sc1[i]);
      for (const cid of ['cie2', 'cie3-ak', 'cie3-lv']) {
        db.prepare("INSERT OR IGNORE INTO attempts(user_id,contest_id,status,started_at,finished_at,score_override) VALUES(?,?,?,?,?,?)").run(uid, cid, 'done', 1, 2, sc4[i]);
      }
    }));
  } else {
    // Ensure peers exist on newer contests too if DB was upgraded
    const peers = db.prepare("SELECT id FROM users WHERE email LIKE '%@peer.local' ORDER BY id").all();
    const sc4 = [400, 400, 400, 300, 300, 300, 300, 200, 200, 200, 200, 200, 200, 100, 100, 100, 100, 100, 100, 100, 0, 0, 0, 0];
    tx(() => peers.forEach((u, i) => {
      for (const cid of ['cie2', 'cie3-ak', 'cie3-lv']) {
        db.prepare("INSERT OR IGNORE INTO attempts(user_id,contest_id,status,started_at,finished_at,score_override) VALUES(?,?,?,?,?,?)").run(u.id, cid, 'done', 1, 2, sc4[i % sc4.length]);
      }
    }));
  }
}

module.exports = { db, tx, hashPw, checkPw, seed };

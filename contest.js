/* Contests, contest details, proctoring, leaderboards, submissions, and Arena bridge (window.CTX + window.CT). */
(()=>{
const LAB={tab:'Tab switch',blur:'Window blur',paste:'Paste attempt',fs:'Fullscreen exit',rightclick:'Right click'};
let CID='cie3-ak',ST=null,ERR=null,LST=null,LB=null,SUBS=null,tab='ov',showAct=false,TI=null,loaded='',deadline=0;
let C_TAB='all',C_Q='',C_STATUS='all',C_SORT='newest';
let S_SRC='all',S_VER='all',S_LANG='all';

const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const DK=()=>{try{return'lmsDrafts:'+JSON.parse(localStorage.getItem('lmsUser')).email}catch(e){return'lmsDrafts:'}};
const getD=()=>{try{return JSON.parse(localStorage.getItem(DK()))||{}}catch(e){return{}}};
const setD=(k,v)=>{const d=getD();d[k]=v;try{localStorage.setItem(DK(),JSON.stringify(d))}catch(e){}};
const fmt=ms=>{const s=Math.floor(Math.max(0,ms)/1000);return[s/3600|0,(s%3600)/60|0,s%60].map(x=>String(x).padStart(2,'0')).join(':')};
const CODING_MS=100*60*1000;
function syncDeadline(cid,st){
  if(!st||!st.attempt||st.attempt.status!=='live'){deadline=0;return}
  const srvEnd=Date.now()+st.attempt.timeLeftMs;
  if(window.Quiz&&Quiz.isDone(cid,st.attempt.startedAt)){
    let ce=getD()['codingEnd_'+cid];
    if(!ce||typeof ce!=='number'){ce=Date.now()+CODING_MS;setD('codingEnd_'+cid,ce)}
    deadline=Math.min(srvEnd,ce);
  }else{deadline=srvEnd}
}
const when=ms=>new Date(ms).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}).toLowerCase();
const inArena=()=>!!(ST&&ST.attempt&&ST.attempt.status==='live'&&/\/arena$/.test(location.hash));
const isSeb=()=>/\bSEB\b/i.test(navigator.userAgent||'')||!!window.SafeExamBrowser;
window.SEB_REQ=false;
api('GET','/health').then(r=>{if(r.ok&&r.data){window.SEB_REQ=!!r.data.sebRequired;if(window.SEB_REQ)render()}});

function sebModal(cid){
  const cfgPath='/api/seb-config'+(cid?'?contest='+encodeURIComponent(cid):'');
  const sebProto=(location.protocol==='https:'?'sebs://':'seb://')+location.host+cfgPath;
  const m=document.createElement('div');m.className='mdl2';
  m.onclick=e=>{if(e.target===m)m.remove()};
  m.innerHTML=`<div class="mdl2c" style="width:min(480px,92vw)"><div class="a2mh"><b>Safe Exam Browser Required</b><button class="a2ib" onclick="this.closest('.mdl2').remove()">✕</button></div><p class="mut" style="margin:10px 0 14px;line-height:1.55">This assessment is locked to <b>Safe Exam Browser (SEB)</b>. Standard browsers cannot enter the quiz or coding arena.</p><div style="display:flex;flex-direction:column;gap:10px"><a class="btn" style="text-decoration:none;text-align:center;line-height:40px" href="${sebProto}">Launch in Safe Exam Browser</a><a class="btn2" style="text-decoration:none;text-align:center;line-height:38px" href="${cfgPath}" download>Download Exam Config (.seb)</a></div><p class="mut" style="margin-top:12px;font-size:12px">1. Install Safe Exam Browser (safeexambrowser.org).<br>2. Click <b>Launch</b> above or open the downloaded <code>.seb</code> file.</p></div>`;
  document.body.appendChild(m);
}

function toast(m){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=m;t.style.opacity=1;clearTimeout(t._t);t._t=setTimeout(()=>t.style.opacity=0,2600)}

const CTX=window.CTX={
  esc,getD,setD,when,toast,
  get ST(){return ST},
  get CP(){return'/contests/'+CID},
  tickNow(){const e=document.getElementById('tm');if(e&&deadline)e.textContent=fmt(deadline-Date.now())},
  load
};

async function load(cid=CID){
  CID=cid;
  const r=await api('GET','/contests/'+CID);
  if(r.ok){ST=r.data;ERR=null;syncDeadline(CID,ST)}
  else ERR=r.data.error||'Could not load the contest';
  render();
}
async function loadList(){const r=await api('GET','/contests');if(r.ok){LST=r.data.contests;ERR=null}else ERR=r.data.error;render()}
async function loadLB(cid=CID){CID=cid;const r=await api('GET',`/contests/${CID}/leaderboard`);if(r.ok){LB=r.data.rows;ERR=null}else ERR=r.data.error;render()}
async function loadSubs(){const r=await api('GET','/submissions');if(r.ok){SUBS=r.data;ERR=null}else ERR=r.data.error;render()}

const CT=window.CT={toast,isSeb,sebModal,
  clear(){ST=LST=LB=SUBS=null;ERR=null;loaded='';clearInterval(TI);window.Quiz&&Quiz.forget&&Quiz.forget();window.Arena&&Arena.forget&&Arena.forget()},
  retry(){ERR=null;loaded='';render()},
  setFilter(k,v){if(k==='tab')C_TAB=v;else if(k==='q')C_Q=v;else if(k==='status')C_STATUS=v;else if(k==='sort')C_SORT=v;render();if(k==='q'){const i=document.getElementById('cq');if(i){i.focus();i.setSelectionRange(v.length,v.length)}}},
  setSubFilter(k,v){if(k==='src')S_SRC=v;else if(k==='ver')S_VER=v;else if(k==='lang')S_LANG=v;render()},
  async enter(cid=CID){
    if(window.SEB_REQ&&!isSeb()){sebModal(cid);return}
    CID=cid;
    if(!isSeb()){const d=document.documentElement,req=d.requestFullscreen||d.webkitRequestFullscreen;try{req&&Promise.resolve(req.call(d)).catch(()=>{})}catch(e){}}
    const r=await api('POST',`/contests/${CID}/enter`,{});
    if(!r.ok){toast(r.data.error||'Could not start the contest');try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}return}
    ST=r.data;ERR=null;syncDeadline(CID,ST);
    window.Quiz&&Quiz.forget&&Quiz.forget();
    window.Arena&&Arena.forget&&Arena.forget();
    loaded=`contest/${CID}/arena`;
    location.hash=`contest/${CID}/arena`;
  },
  async finish(auto){
    if(!auto&&!confirm('End the test? You will not be able to re-enter the arena.'))return;
    const r=await api('POST',`/contests/${CID}/finish`,{});
    try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}
    if(r.ok)ST=r.data;
    window.Quiz&&Quiz.forget&&Quiz.forget();
    window.Arena&&Arena.forget&&Arena.forget();
    loaded=`contest/${CID}`;
    location.hash=`contest/${CID}`;
    render();
  },
  async reset(){
    if(!confirm('Reset your attempt? (demo only — deletes your submissions for this contest)'))return;
    const r=await api('POST',`/contests/${CID}/reset`,{});
    if(r.ok){ST=r.data;tab='ov';window.Quiz&&Quiz.clearContest&&Quiz.clearContest(CID);window.Quiz&&Quiz.forget&&Quiz.forget();window.Arena&&Arena.forget&&Arena.forget();toast('Attempt reset');render()}
    else toast(r.data.error);
  },
  tab(x){tab=x;render()},
  act(){showAct=!showAct;render()},
  fsBack(){const d=document.documentElement,req=d.requestFullscreen||d.webkitRequestFullscreen;try{req&&Promise.resolve(req.call(d)).catch(()=>{})}catch(e){}const o=document.getElementById('fso');if(o)o.style.display='none'},
  async viewSub(id){
    const r=await api('GET','/submissions/'+id);
    if(!r.ok)return toast(r.data.error);
    const m=document.createElement('div');m.className='mdl2';
    m.onclick=e=>{if(e.target===m)m.remove()};
    m.innerHTML=`<div class="mdl2c" style="width:min(780px,94vw)"><div class="a2mh"><b>${esc(r.data.verdict)} · ${r.data.passed}/${r.data.total} tests · ${esc(r.data.language)}</b><button class="a2ib" onclick="this.closest('.mdl2').remove()">✕</button></div><pre class="pre" style="max-height:62vh;overflow:auto">${esc(r.data.code)}</pre></div>`;
    document.body.appendChild(m);
  }
};

/* proctoring */
const pct=c=>Math.max(0,100-c.tab*5-c.blur*2-c.paste*5-c.fs*5);
function ev(t){
  if(!inArena()||!ST)return;
  const k=ST.integrity.counts;if(t in k)k[t]++;
  ST.integrity.pct=pct(k);
  ST.events.unshift({label:LAB[t]||t,note:'—',at:Date.now(),type:t});
  window.Arena&&Arena.touch&&Arena.touch();
  api('POST',`/contests/${CID}/events`,{type:t});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)ev('tab')});
addEventListener('blur',()=>setTimeout(()=>{if(!document.hidden)ev('blur')},100));
document.addEventListener('fullscreenchange',()=>{if(inArena()&&!document.fullscreenElement){ev('fs');const o=document.getElementById('fso');if(o)o.style.display='flex'}});
['paste','copy','cut'].forEach(k=>document.addEventListener(k,e=>{if(inArena()){e.preventDefault();if(k==='paste')ev('paste');toast('Copy / paste is disabled in this contest')}},true));
document.addEventListener('contextmenu',e=>{if(inArena()){e.preventDefault();ev('rightclick');toast('Right click is disabled')}});

/* helpers */
const loading=()=>ERR?`<div class="card" style="margin:40px auto;max-width:520px;text-align:center"><b style="color:#f87171">${esc(ERR)}</b><p class="mut" style="margin:12px 0 16px">Make sure the server is running.</p><button class="btn2" style="width:auto;padding:9px 20px" onclick="CT.retry()">Retry</button></div>`:'<div class="card mut" style="margin:40px auto;max-width:520px;text-align:center">Loading…</div>';
const sec=t=>`<div class="card"><h3 style="margin-bottom:14px">${t[0]}</h3>${t[1]}</div>`;
const chipFor=s=>s==='ended'?'Ended':s==='archived'?'Archived':'Live';
const dur=ms=>{const m=Math.round(ms/60000);return m>=60?Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':''):m+'m'};
const durLong=ms=>{const m=Math.round(ms/60000);const h=Math.floor(m/60),r=m%60;return(h?h+(h===1?' hour':' hours'):'')+(h&&r?' ':'')+(r?r+' mins':'')};
const parseDate=(dStr)=>{const t=Date.parse(String(dStr||'').replace(/,.*$/,''));return isNaN(t)?0:t};

P.contests=()=>{
  const H=head('Contests','Compete in coding contests in real-time with leaderboards');
  if(!LST)return H+loading();
  const orderMap={'cie3-ak':5,'cie3-lv':4,'cie2':3,'cie1':2,'dummy':1};
  let list=LST.filter(c=>{
    const st=c.status;
    if(C_TAB==='live'&&st!=='live')return false;
    if(C_TAB==='upcoming'&&!(c.id.startsWith('cie3')&&st==='live'))return false;
    if(C_TAB==='past'&&st==='live')return false;
    if(C_STATUS!=='all'&&st!==C_STATUS)return false;
    if(C_Q){const ql=C_Q.toLowerCase();const d=(c.info&&c.info.description)||'';if(!c.title.toLowerCase().includes(ql)&&!d.toLowerCase().includes(ql))return false}
    return true;
  });
  if(C_SORT==='newest')list.sort((a,b)=>(parseDate(b.info&&b.info.dateLabel)-parseDate(a.info&&a.info.dateLabel))||((orderMap[b.id]||0)-(orderMap[a.id]||0)));
  else if(C_SORT==='oldest')list.sort((a,b)=>(parseDate(a.info&&a.info.dateLabel)-parseDate(b.info&&b.info.dateLabel))||((orderMap[a.id]||0)-(orderMap[b.id]||0)));
  else if(C_SORT==='part')list.sort((a,b)=>b.participants-a.participants);

  return`${H}<div class="tabs2">${[['all','All'],['live','Live now'],['upcoming','Upcoming'],['past','Past']].map(x=>`<span class="${C_TAB===x[0]?'on':''}" onclick="CT.setFilter('tab','${x[0]}')">${x[1]}</span>`).join('')}</div>
<div class="row" style="margin-bottom:12px"><div class="sbx" style="width:448px">${ico('search',16)}<input id="cq" class="sinp" value="${esc(C_Q)}" placeholder="Search contests..." oninput="CT.setFilter('q',this.value)"></div><div class="rsel"><span class="mut14">${list.length} result${list.length===1?'':'s'}</span><select class="sel" style="width:165px" onchange="CT.setFilter('sort',this.value)"><option value="newest" ${C_SORT==='newest'?'selected':''}>Newest First</option><option value="oldest" ${C_SORT==='oldest'?'selected':''}>Oldest First</option><option value="part" ${C_SORT==='part'?'selected':''}>Most Participants</option></select></div></div>
<div class="frow">${ico('sliders',16)}<select class="sel" style="width:120px" onchange="CT.setFilter('status',this.value)"><option value="all" ${C_STATUS==='all'?'selected':''}>Status: All</option><option value="live" ${C_STATUS==='live'?'selected':''}>Live</option><option value="ended" ${C_STATUS==='ended'?'selected':''}>Ended</option><option value="archived" ${C_STATUS==='archived'?'selected':''}>Archived</option></select>${SEL('Type')}${SEL('Access')}${SEL('My Contests')}</div>
<div class="cgrid">${list.length?list.map(c=>{
    const info=c.info||{};
    const tags=info.tags||['Course','Proctored','ICPC'];
    const chipIcon=t=>t==='Course'?ico('lock',12):t==='Proctored'?ico('shield',12):t==='Code'?ico('code',12):'';
    return`<div class="ccard"><div class="cc-t"><b title="${esc(c.title)}">${esc(c.title)}</b><span class="cc-c ${c.status==='live'?'live':''}">${chipFor(c.status)}</span></div><p class="cc-s">${esc(info.subtitle||'Competitive · Competitive Coding')}</p><p class="cc-d">${esc(info.description||c.title)}</p><div class="cc-st"><span>${ico('users',16)}${c.participants}</span><span>${ico('trophy',16)}${c.problems} problems</span><span>${ico('clock',16)}${dur(c.durationMs)}</span></div><div class="cc-ch">${tags.map(t=>`<span${t==='Proctored'?' class="proc-chip"':''}>${chipIcon(t)}${esc(t)}</span>`).join('')}</div><div class="cc-dt">${ico('calendar',12)}${esc(info.dateLabel||'19 Dec 2026, 09:00 am')}</div><a class="cc-b" href="#contest/${c.id}">View Details</a></div>`;
  }).join(''):'<div class="card mut" style="grid-column:1/-1;text-align:center">No contests match your filters.</div>'}</div>`;
};

function detail(){
  if(!ST)return loading();
  const A=ST.attempt,done=A&&A.status==='done',live=A&&A.status==='live',qDone=live&&window.Quiz&&Quiz.isDone(ST.contest.id,A.startedAt),T=esc(ST.contest.title);
  const info=ST.contest.info||{},sch=info.schedule||{};
  const procMode=info.proctoring||'BASIC',accessMode=info.access||'COURSE ONLY',org=info.organizer||'Admin';
  const status=`<div class="stbox"><b style="color:var(--grn);font-size:16px">Registered</b><div class="mut">Rank #${A?ST.rank:'—'} · Score: ${ST.score}</div>${isSeb()?`<small class="mut fin" style="color:var(--grn)">${ico('shieldcheck',13)} Safe Exam Browser Verified</small>`:window.SEB_REQ?`<small class="mut fin" style="color:#fbbf24">${ico('lock',13)} Safe Exam Browser required</small>`:''}${done?`<small class="mut fin">${ico('checkcircle',13)} You finished this contest — the arena is locked.</small>`:qDone?`<small class="mut fin" style="color:var(--grn)">${ico('checkcircle',13)} Technical Aptitude Quiz submitted — ready for coding.</small>`:''}</div>${done?'':`<button class="btn enter" onclick="CT.enter('${ST.contest.id}')">${ico('play',14)} ${qDone?'Enter Coding Arena':live?'Resume Quiz':'Enter Arena'}</button>`}`;
  const rules=sec(['Rules & Settings',`<div class="g2e"><span>${ico('clock',16)}Duration: ${durLong(ST.contest.durationMs)}</span><span>${ico('trophy',16)}Scoring: ICPC</span><span>${ico('code',16)}Max Submissions: ${ST.contest.maxSubs}/problem</span><span>${ico('users',16)}Capacity: ${ST.contest.participants} (unlimited)</span></div><div class="proc"><b class="procH">${ico('shield',16)}Proctored Contest (${esc(procMode)})</b><p style="margin-top:10px"><span class="chip">No Copy/Paste</span><span class="chip">No Tab Switch</span><span class="chip">Fullscreen Required</span></p></div><p class="mut" style="margin-top:14px">Allowed languages: <b style="color:#fff">PYTHON, JAVA, C, CPP</b></p>`]);
  const n=ST.problems.length||1,pc=Math.round(ST.score/(n*100)*100),solved=Math.round(ST.score/100);
  const results=done?sec(['Your Results',`<div class="g4" style="margin-bottom:16px"><div class="card" style="margin:0"><div class="mut">Rank</div><b style="font-size:26px;color:var(--acc)">#${ST.rank}</b></div><div class="card" style="margin:0"><div class="mut">Score</div><b style="font-size:26px;color:var(--yel)">${ST.score} / ${n*100}</b></div><div class="card" style="margin:0"><div class="mut">Solved</div><b style="font-size:26px;color:var(--grn)">${solved} / ${n}</b></div><div class="card" style="margin:0"><div class="mut">Integrity</div><b style="font-size:26px;color:var(--grn)">${ST.integrity.pct}%</b></div></div><div class="mut" style="margin-bottom:6px">Performance — ${pc}%</div><div class="bar" style="margin-bottom:18px"><i style="width:${pc}%;background:${pc>=50?'var(--grn)':'var(--org)'}"></i></div><table><tr><th>Problem</th><th>Verdict</th><th>Tests passed</th><th>Attempts</th><th>Points</th></tr>${ST.problems.map(p=>{const s=p.my;return`<tr><td><b>${p.id}. ${esc(p.title)}</b></td><td>${s?`<span class="${s.ok?'ok':'bad'}">${esc(s.verdict)}</span>`:'<span class="mut">Not attempted</span>'}</td><td>${s?s.best+' / '+s.total:'—'}</td><td>${s?s.attempts:0}/${ST.contest.maxSubs}</td><td>${s&&s.ok?p.points:0}</td></tr>`}).join('')}</table>`]):'';
  const body=tab==='ov'?sec(['Description',`<p>${esc(info.description||ST.contest.title)}</p>`])+rules+results:tab==='pb'?sec(['Problems',ST.problems.map(p=>{const s=p.my;return`<div class="act"><div><b>${p.id}. ${esc(p.title)}</b><span class="mut">${esc(p.level)} · ${p.points} pts</span></div>${s?`<span class="${s.ok?'ok':'bad'}">${esc(s.verdict)}</span>`:`<span class="mut">${live?'Open in arena':done?'Not attempted':'Starts when you enter'}</span>`}</div>`}).join('')]):sec(['Announcements','<p class="mut">No announcements yet.</p>']);
  const c=ST.integrity.counts,ib=[['Tab switches',c.tab],['Window blurs',c.blur],['Paste attempts',c.paste],['Fullscreen exits',c.fs]].map(x=>`<div class="ib"><b class="mono">${x[1]}</b><span>${x[0]}</span></div>`).join('');
  const flags=c.tab+c.blur+c.paste+c.fs,acts=showAct?(ST.events.length?ST.events.map(e=>`<div class="evr"><span class="chip">${esc(e.label)}</span><span class="mono mut">${when(e.at)}</span><div class="mut">${esc(e.note)}</div></div>`).join(''):'<p class="mut">No activity recorded.</p>'):'';
  const row=(a,b)=>`<div class="row" style="padding:7px 0"><span class="mut">${a}</span><b>${b}</b></div>`;
  const intColor=ST.integrity.pct>=85?'var(--grn)':ST.integrity.pct>=60?'var(--yel)':'#f87171';
  const side=`<div class="card"><h3 style="margin-bottom:16px">Your Status</h3>${status}</div>
<div class="card"><div class="row" style="align-items:flex-start;gap:12px"><div><b class="pint">${ico('shield',18)}My proctoring integrity</b><p class="mut" style="margin-top:6px">What our proctoring recorded about your session. This is visible only to you and the organisers.</p></div><b class="mono" style="color:${intColor};font-size:28px">${ST.integrity.pct}%</b></div><p class="mut" style="margin:16px 0">${flags?'Integrity flags were recorded for this session.':'No integrity flags recorded. Clean session — nice.'}</p><div class="g4s">${ib}</div><button class="lk" onclick="CT.act()">${ico(showAct?'up':'chevdown',14)} ${showAct?'Hide':'Show'} detailed activity</button>${acts}</div>
<div class="card"><h3>Details</h3><p class="mut" style="margin-bottom:10px">All times in IST</p>${row(ico('calendar',16)+' Starts',esc(sch.starts||'19 Dec 2026, 09:00 am'))}${row(ico('calendar',16)+' Ends',esc(sch.ends||'19 Dec 2026, 11:00 am'))}<hr>${row(ico('userplus',16)+' Reg. Opens',esc(sch.regOpens||'19 Dec 2026, 09:00 am'))}${row(ico('userplus',16)+' Reg. Closes',esc(sch.regCloses||'19 Dec 2026, 09:30 am'))}${row(ico('clock',16)+' Duration',durLong(ST.contest.durationMs))}${row(ico('trophy',16)+' Problems',ST.problems.length)}${row(ico('users',16)+' Participants',ST.contest.participants)}${row('Access','<span class="chipc">'+ico('lock',12)+' '+esc(accessMode)+'</span>')}${row('Proctoring','<span class="chipc">'+ico('shield',12)+' '+esc(procMode)+'</span>')}${row('Organizer',esc(org))}</div>
<div class="card"><h3 style="margin-bottom:14px">Quick Links</h3>${[['Editorials','book'],['Certificates','award'],['Virtual Participation','refresh'],['Spaced Repetition','brain']].map(x=>`<button class="ql" onclick="CT.toast('${x[0]} will be available after results are published')">${ico(x[1],16)}${x[0]}</button>`).join('')}<a class="ql" href="/api/seb-config?contest=${ST.contest.id}" download>${ico('shield',16)}Download SEB Config (.seb)</a><a class="ql" href="#submissions">${ico('filetext',16)}All Submissions</a><button class="lk" style="margin-top:14px" onclick="CT.reset()">${ico('refresh',14)} Reset demo attempt</button></div>`;
  return`<div class="row" style="align-items:flex-start;margin-bottom:20px"><div style="display:flex;gap:28px;align-items:flex-start;flex-wrap:wrap"><a class="back" href="#contests">${ico('arrowleft',16)}Back to contests</a><div><h1 style="display:inline">${T}</h1> <span class="chip" style="vertical-align:middle">${done?'Ended':'Live'}</span><p class="mut" style="font-size:16px;margin-top:6px">COMPETITIVE · ICPC scoring · Competitive Coding</p></div></div><a class="btn2 lnk" style="width:auto;margin:0;padding:11px 22px" href="#contest/${ST.contest.id}/lb">${ico('bars',16)}Leaderboard</a></div>
<div class="ctabs">${[['ov','Overview'],['pb',`Problems (${ST.problems.length})`],['an','Announcements (0)']].map(t=>`<span class="${tab===t[0]?'on':''}" onclick="CT.tab('${t[0]}')" style="cursor:pointer">${t[1]}</span>`).join('')}</div><div class="g2e2"><div>${body}</div><div>${side}</div></div>`;
}

function lb(){
  if(!LB)return loading();
  return`<a class="back" href="#contest/${CID}">${ico('arrowleft',16)}Back to contest</a><h1 style="margin:16px 0 20px">${esc(ST?ST.contest.title:'Contest')} — Leaderboard</h1><div class="card"><table><tr><th>Rank</th><th>Name</th><th>Score</th></tr>${LB.map(r=>`<tr style="${r.you?'background:#0c2238':''}"><td>#${r.rank}</td><td>${esc(r.name)}${r.you?' (you)':''}</td><td>${r.score}</td></tr>`).join('')}</table></div>`;
}

function arenaHost(){
  if(!ST)return loading();
  if(!ST.attempt||ST.attempt.status!=='live'){setTimeout(()=>{location.hash='contest/'+CID});return''}
  return`<div id="arena" class="a2"></div>`;
}

P.contest=()=>{
  if(ERR&&!ST)return loading();
  const a=ROUTE.split('/'),cid=a[1]||'cie3-ak';
  if(cid==='dummy')return`<a class="back" href="#contests">${ico('arrowleft',16)}Back to contests</a><h1 style="margin:16px 0">CIE 1 Dummy <span class="chip">Archived</span></h1><div class="card mut">This contest has been archived and has no participants.</div>`;
  CID=cid;
  return a[2]==='arena'?arenaHost():a[2]==='lb'?lb():detail();
};

P.submissions=()=>{
  const H=`<h1 class="ph sh">${ico('history',32)} My Submissions</h1><p class="ps" style="max-width:700px">Every problem you've attempted — practice + contest — sorted by most recent. Click a row to see the code you wrote and the per-test verdict.</p>`;
  if(!SUBS)return H+loading();
  const S=SUBS;
  const rows=S.rows.filter(r=>(S_VER==='all'||r.verdict===S_VER)&&(S_LANG==='all'||r.language===S_LANG));
  const langs=[...new Set(S.rows.map(r=>r.language))];
  const ST4=[['TOTAL SUBMISSIONS',S.total,'Across practice + contest',''],['ACCEPTED',S.accepted,'Got AC at least once','checkcircle'],['PRACTICE',0,'Outside any contest','code'],['CONTEST',S.total,'Inside contests / live rounds','trophy']];
  return`${H}<div class="g4s4">${ST4.map(s=>`<div class="sc4"><div class="sl4">${s[3]?ico(s[3],14):''}${s[0]}</div><b>${s[1]}</b><span>${s[2]}</span></div>`).join('')}</div>
<div class="fcard"><div class="fl"><label>Source</label><select class="sel" style="width:128px" onchange="CT.setSubFilter('src',this.value)"><option value="all">All</option><option value="contest">Contest</option></select></div><div class="fl"><label>Verdict</label><select class="sel" style="width:178px" onchange="CT.setSubFilter('ver',this.value)"><option value="all" ${S_VER==='all'?'selected':''}>All verdicts</option><option value="Accepted" ${S_VER==='Accepted'?'selected':''}>Accepted</option><option value="Wrong Answer" ${S_VER==='Wrong Answer'?'selected':''}>Wrong Answer</option><option value="Compilation Error" ${S_VER==='Compilation Error'?'selected':''}>Compilation Error</option><option value="Runtime Error" ${S_VER==='Runtime Error'?'selected':''}>Runtime Error</option><option value="Time Limit Exceeded" ${S_VER==='Time Limit Exceeded'?'selected':''}>Time Limit Exceeded</option></select></div><div class="fl"><label>Language</label><select class="sel" style="width:148px" onchange="CT.setSubFilter('lang',this.value)"><option value="all">All languages</option>${langs.map(l=>`<option value="${esc(l)}" ${S_LANG===l?'selected':''}>${esc(l)}</option>`).join('')}</select></div><span class="fm">${rows.length} submissions matching filters</span></div>
<div class="tcard"><table class="stbl"><tr><th>Problem</th><th>Source</th><th>Verdict</th><th>Score</th><th>Language</th><th>Time</th><th>Submitted</th><th>Action</th></tr>${rows.length?rows.map(r=>`<tr><td><b>${esc(r.title)}</b><small>${esc(r.contest)} · ${esc(r.problem_id)}</small></td><td><span class="chipc">${ico('code',12)} Contest</span></td><td><span class="vd ${r.verdict==='Accepted'?'ok':'bad'}">${r.verdict==='Accepted'?ico('checkcircle',13):''} ${esc(r.verdict)}</span></td><td>${r.passed}/${r.total}</td><td class="lg2">${esc(r.language)}</td><td>${r.time_ms}ms</td><td>${new Date(r.created_at).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td><button class="vbtn" onclick="CT.viewSub(${r.id})">View</button></td></tr>`).join(''):'<tr><td colspan="8" class="mut" style="padding:28px 0">No submissions yet — enter a contest and submit some code.</td></tr>'}</table></div>`;
};

window.afterRender=full=>{
  clearInterval(TI);
  const a=full.split('/');
  if(a[0]==='contest'&&a[1]&&a[1]!=='dummy'){
    if(CID!==a[1]){CID=a[1];ST=null;LB=null;loaded=''}
  }
  if(loaded!==full){
    loaded=full;
    if(TOK.get()){
      if(a[0]==='contest'&&a[1]&&a[1]!=='dummy'){a[2]==='lb'?loadLB(a[1]):load(a[1])}
      else if(a[0]==='contests')loadList();
      else if(a[0]==='submissions')loadSubs();
    }
  }
  if(!/\/arena$/.test(full)&&!/^quiz\//.test(full)){window.Quiz&&Quiz.forget&&Quiz.forget()}
  if(/^quiz\/(.+)$/.test(full)){
    if(window.SEB_REQ&&!isSeb()){sebModal('');location.hash='quizzes';return}
    const qid=full.split('/')[1];
    window.Arena&&Arena.forget&&Arena.forget();
    window.Quiz&&Quiz.mount(qid,'standalone',20,'standalone');
    TI=setInterval(()=>{const o=document.getElementById('fso');if(o&&!isSeb()&&!document.fullscreenElement&&document.documentElement.requestFullscreen&&o.style.display!=='flex')o.style.display='flex'},1000);
    return;
  }
  if(/\/arena$/.test(full)&&ST&&ST.attempt&&ST.attempt.status==='live'){
    if(window.SEB_REQ&&!isSeb()){sebModal(CID);location.hash='contest/'+CID;return}
    if(window.Quiz&&!Quiz.isDone(CID,ST.attempt.startedAt)){
      window.Arena&&Arena.forget&&Arena.forget();
      Quiz.mount(CID,ST.attempt.startedAt);
    }else{
      window.Quiz&&Quiz.forget&&Quiz.forget();
      window.Arena&&Arena.mount&&Arena.mount();
    }
    const tick=()=>{
      const left=deadline-Date.now();
      CTX.tickNow();
      if(left<=0){clearInterval(TI);CT.finish(true);return}
      const o=document.getElementById('fso');
      if(o&&!isSeb()&&!document.fullscreenElement&&document.documentElement.requestFullscreen&&o.style.display!=='flex')o.style.display='flex';
    };
    tick();
    TI=setInterval(tick,1000);
  }
};
})();

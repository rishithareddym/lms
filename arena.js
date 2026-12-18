/* The contest arena (matches the real site): statement | editor | results, with persistent editor state. */
(()=>{
const S=window.CTX,CT=window.CT,esc=S.esc,$=id=>document.getElementById(id);
const LANG=[['PYTHON','Python'],['JAVASCRIPT','JavaScript'],['TYPESCRIPT','TypeScript'],['JAVA','Java'],['C','C'],['CPP','C++'],['GO','Go'],['RUST','Rust'],['SQL','SQL'],['MYSQL','MySQL'],['POSTGRESQL','PostgreSQL']];
let cur=null,bt='samples',LR={},busy='',ed=null,mounted=null,custom='',font=+(localStorage.getItem('lmsFont')||14),LAY={lw:46,bh:34};
try{Object.assign(LAY,JSON.parse(localStorage.getItem('lmsLayout')||'{}'))}catch(e){}
const A=window.Arena={};
const P=()=>S.ST&&S.ST.problems.find(p=>p.id===cur);
const inl=t=>esc(t).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
const md=s=>{if(!s)return'';return String(s).replace(/\r/g,'').split(/\n{2,}/).map(b=>{const L=b.split('\n');return L.every(l=>/^\s*[-*•]\s+/.test(l))?'<ul>'+L.map(l=>'<li>'+inl(l.replace(/^\s*[-*•]\s+/,''))+'</li>').join('')+'</ul>':'<p>'+L.map(inl).join('<br>')+'</p>'}).join('')};
const langOf=id=>{const d=S.getD();return d['L'+id]||d.LANG||'PYTHON'};
const key=(p,l)=>S.ST.contest.id+':'+p.id+l;
const codeOf=(p,l)=>{const v=S.getD()[key(p,l)];return v==null?((p.starters&&p.starters[l])||''):v};
function modal(html){const m=document.createElement('div');m.className='mdl2';m.onclick=e=>{if(e.target===m)m.remove()};m.innerHTML='<div class="mdl2c">'+html+'</div>';document.body.appendChild(m);return m}
/* ---------- statement ---------- */
function table(b){return `<h3 class="a2h3">${esc(b.title||'')}</h3><div class="a2tbl"><table><tr><th></th>${b.head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${b.rows.map(r=>`<tr><th>${esc(r[0])}</th>${r.slice(1).map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}${b.marks?`<tr class="mk">${b.marks.map(m=>`<td>${esc(m)}</td>`).join('')}</tr>`:''}</table></div>${b.caption?`<p class="a2cap">${esc(b.caption)}</p>`:''}`}
function blocks(p){
  if(p.blocks)return p.blocks.map(b=>b.k==='h'?`<h3 class="a2h3">${esc(b.text)}</h3>`:b.k==='md'?`<div class="a2md">${md(b.text)}</div>`:b.k==='viz'?`<h3 class="a2h3">${esc(b.title||'')}</h3><pre class="a2viz">${esc(b.text)}</pre>`:b.k==='table'?table(b):'').join('');
  return(p.visualizations||[]).map(v=>`<h3 class="a2h3">${esc(v.title||'')}</h3><pre class="a2viz">${esc(v.text||'')}</pre>`).join('')+(p.description?`<h3 class="a2h3">Description</h3><div class="a2md">${md(p.description)}</div>`:'')+(p.task?`<h3 class="a2h3">Task</h3><div class="a2md">${md(p.task)}</div>`:'')}
function statement(){const p=P();if(!p||!$('a2lc'))return;const lv=String(p.level||'').toLowerCase();
  $('a2lc').innerHTML=`<div class="a2tt"><h1>${esc(p.id)}. ${esc(p.title)}</h1><span class="a2nv"><button onclick="CT.prev()" title="Previous problem (Ctrl+[)">${ico('chevleft',16)}</button><button onclick="CT.next()" title="Next problem (Ctrl+])">${ico('chevright',16)}</button></span></div>
<div class="a2bd"><span class="a2lv ${lv}">${esc(p.level)}</span><span class="pts">${p.points} pts</span><span class="tlm">${ico('clock',13)} ${p.timeLimitMs/1000}s ${p.memoryMb||256}MB</span></div>
${p.summary?`<div class="a2md a2sum">${md(p.summary)}</div>`:''}${blocks(p)}
<h4 class="a2fh">Input Format</h4><div class="a2box">${md(p.inputFormat)}</div><h4 class="a2fh">Output Format</h4><div class="a2box">${md(p.outputFormat)}</div><h4 class="a2fh">Constraints</h4><div class="a2box">${md(p.constraints)}</div>
${(p.examples||[]).map((x,i)=>`<h4 class="a2fh">Example ${i+1}</h4><div class="a2exg"><div><div class="a2lb">INPUT</div><pre class="a2ex">${esc(x.input)}</pre></div><div><div class="a2lb">OUTPUT</div><pre class="a2ex">${esc(x.output)}</pre></div></div>${x.explanation?`<div class="a2expl"><b>Explanation</b><div class="a2md">${md(x.explanation)}</div></div>`:''}`).join('')}
<div class="a2meta">Scoring: ICPC<br>Max submissions: ${S.ST.contest.maxSubs}</div>`;
  $('a2lc').scrollTop=0}
/* ---------- header ---------- */
function hdr(){const st=S.ST;if(!st||!$('a2h'))return;const tabs=st.problems.map(x=>{const m=x.my;return`<button class="a2p ${m?(m.ok?'ok':'try'):''} ${x.id===cur?'on':''}" onclick="CT.go('${x.id}')">${esc(x.id)}</button>`}).join('');
  $('a2h').innerHTML=`<button class="a2back" onclick="CT.back()" title="Back to contest">${ico('arrowleft',18)}</button><b class="a2t">${esc(st.contest.title)}</b><div class="a2tabs">${tabs}</div>
<div class="a2rt"><span class="a2pp">${ico('users',14)} ${st.contest.participants}</span><span class="a2tm">${ico('wifioff',14)}${ico('timer',15)}<span id="tm">--:--:--</span>${ico('volume',14)}</span><button class="a2hb" onclick="CT.history()">${ico('history',15)} History</button><button class="a2ib" onclick="CT.board()" title="Leaderboard">${ico('trophy',16)}</button><button class="a2fin" onclick="CT.finishAsk()">${ico('send',14)} Finish</button></div>`;
  S.tickNow&&S.tickNow();A.touch()}
A.touch=()=>{const e=$('a2pill');if(e&&S.ST){const p=S.ST.integrity.pct;e.className='a2pill '+(p>=85?'ok':p>=60?'warn':'bad');e.innerHTML=`${ico('shieldcheck',14)} ${p}% ${ico('camera',13)} ${ico('warn',13)} ${ico('fingerprint',13)}`}};
function rh(){const p=P(),l=langOf(p.id);
  if($('a2rtop'))$('a2rtop').innerHTML=`<div class="a2sp2"></div><button class="a2run" id="a2run" onclick="CT.run()">${ico('play',14)} Run sample tests</button><button class="a2sub" id="a2sub" onclick="CT.submit()">${ico('send',14)} Submit</button>`;
  if($('a2rh'))$('a2rh').innerHTML=`<span class="a2cc">${ico('code',16)}</span><select class="a2sel" onchange="CT.lang(this.value)" aria-label="Language">${LANG.map(x=>`<option value="${x[0]}" ${x[0]===l?'selected':''}>${x[1]}</option>`).join('')}</select><div class="a2sp2"></div><button class="a2tbtn" onclick="CT.resetCode()" title="Reset code">${ico('reset',15)}</button><button class="a2tbtn" onclick="CT.font(1)" title="Editor font size">${ico('sliders',15)}</button><button class="a2tbtn" onclick="CT.maxi()" title="Expand editor">${ico('maximize',15)}</button>`;
  buttons()}
function buttons(){const r=$('a2run'),s=$('a2sub');if(!r)return;r.disabled=s.disabled=!!busy;r.innerHTML=busy==='run'?'Running…':ico('play',14)+' Run sample tests';s.innerHTML=busy==='submit'?'Judging…':ico('send',14)+' Submit'}
/* ---------- editor ---------- */
function loadEditor(){const p=P(),l=langOf(p.id);if(!ed)ed=Editor.create($('a2ed'),{lang:l,value:codeOf(p,l),fontSize:font,onChange:v=>{const q=P();if(q)S.setD(key(q,langOf(q.id)),v)}});else{ed.setLang(l);ed.setValue(codeOf(p,l))}}
/* ---------- bottom panel ---------- */
function sampleCards(r){return r.details.map((d,i)=>`<div class="a2sc ${d.ok?'ok':'bad'}"><div class="a2sh">${ico(d.ok?'checkcircle':'xcircle',16)} Sample ${i}</div><div class="a2sg"><div><div class="a2lb">INPUT</div><pre>${esc(d.input)}</pre></div><div><div class="a2lb">EXPECTED</div><pre>${esc(d.expected)}</pre></div><div><div class="a2lb">YOUR OUTPUT</div><pre class="${d.ok?'g':'r'}">${esc(d.msg||d.actual||'')}</pre></div></div></div>`).join('')}
function bottom(){const p=P();if(!p||!$('a2b'))return;const r=LR[p.id]||{};const cnt=r.s?` ${r.s.filter(Boolean).length}/${r.s.length}`:'';let body='';
  if(bt==='samples'){
    if(busy)body=`<p class="a2hint">⏳ ${busy==='run'?'Running your code against the sample tests…':'Judging your submission on all tests…'}</p>`;
    else if(r.details){body=(r.kind==='submit'?`<div class="a2vd ${r.verdict==='Accepted'?'ok':'bad'}"><b>Verdict: ${esc(r.verdict)}</b><span>${r.pc}/${r.total} tests passed · ${r.timeMs}ms</span></div>`:'')+sampleCards(r)+(r.note?`<p class="a2hint">${esc(r.note)}</p>`:'')+`<h4 class="a2hh">${ico('lock',14)} Hidden Tests (${p.hiddenCount})</h4>`+Array.from({length:p.hiddenCount},(_,i)=>{const v=r.h?r.h[i]:null;return`<div class="a2hr ${v==null?'':v?'ok':'bad'}"><span>Hidden test ${i+1}</span><b>${v==null?'Runs on Submit':v?'✓ Passed':'✗ Failed'}</b></div>`}).join('')}
    else body='<p class="a2hint">Click <b>Run sample tests</b> to check your code against the provided examples — no need to type input. For SQL, the tables and data are set up automatically; just write your SELECT.</p>'}
  else if(bt==='custom')body=`<textarea class="a2ci" id="a2ci" placeholder="Type custom input here…" oninput="Arena.cin(this.value)">${esc(custom)}</textarea><button class="a2run" ${busy?'disabled':''} onclick="CT.custom()">${busy==='custom'?'Running…':'Run with custom input'}</button>`;
  else{const c=r.custom;body=r.err?`<pre class="a2err">${esc(r.err)}</pre>`:r.ce?`<pre class="a2err">${esc(r.ce)}</pre>`:r.sys?`<pre class="a2err">${esc(r.sys)}</pre>`:c?(c.ce?`<pre class="a2err">${esc(c.ce)}</pre>`:c.sys?`<pre class="a2err">${esc(c.sys)}</pre>`:`<p class="a2hint">${esc(c.verdict)} · ${c.timeMs}ms</p><pre class="a2out">${esc(c.stdout||'(no output)')}</pre>${c.stderr?`<pre class="a2err">${esc(c.stderr)}</pre>`:''}`):r.verdict?`<pre class="a2out">${esc('Verdict: '+r.verdict+(r.total?`  (${r.pc}/${r.total} tests passed)`:'')+(r.note?'\n'+r.note:''))}</pre>`:'<p class="a2hint">No output yet. Run or submit your code.</p>'}
  $('a2b').innerHTML=`<div class="a2bt">${[['samples','Sample Tests'+cnt],['custom','Custom Input'],['output','Output']].map(x=>`<span class="${bt===x[0]?'on':''}" onclick="CT.bt('${x[0]}')">${x[1]}</span>`).join('')}</div><div class="a2bb">${body}</div>`}
A.cin=v=>{custom=v};
/* ---------- run / submit ---------- */
async function act(kind){if(busy)return;const p=P();if(!p)return;busy=kind;buttons();bottom();
  const r=await window.api('POST',`${S.CP}/problems/${p.id}/${kind}`,{language:langOf(p.id),code:ed.getValue()});busy='';const d=r.data||{};
  if(!r.ok){LR[p.id]={err:d.error||'Request failed'};bt='output';if(r.status===403||r.status===401)S.load()}
  else if(d.verdict==='Compilation Error')LR[p.id]={ce:d.compileError,verdict:d.verdict,kind};
  else if(d.verdict==='System Error')LR[p.id]={sys:d.message,kind};
  else LR[p.id]={details:d.details,s:d.samples,h:kind==='submit'?d.hidden:null,verdict:d.verdict,pc:d.passed,total:d.total,note:d.note,timeMs:d.timeMs,kind};
  const x=LR[p.id];if(r.ok&&kind==='submit'&&d.my){p.my=d.my;S.ST.score=d.score;S.ST.rank=d.rank}
  bt=x.ce||x.sys||x.err?'output':'samples';if(!$('a2b'))return;hdr();rh();bottom()}
/* ---------- layout ---------- */
function layout(){const s=$('a2s');if(!s)return;s.style.setProperty('--lw',LAY.lw+'%');s.style.setProperty('--bh',LAY.bh+'%')}
function drag(el,axis){el.addEventListener('mousedown',e=>{e.preventDefault();const box=$('a2s').getBoundingClientRect(),rb=$('a2s').querySelector('.a2r').getBoundingClientRect();
  const mv=ev=>{if(axis==='x')LAY.lw=Math.max(22,Math.min(70,(ev.clientX-box.left)/box.width*100));else LAY.bh=Math.max(14,Math.min(70,(rb.bottom-ev.clientY)/rb.height*100));layout()};
  const up=()=>{removeEventListener('mousemove',mv);removeEventListener('mouseup',up);try{localStorage.setItem('lmsLayout',JSON.stringify(LAY))}catch(x){}};addEventListener('mousemove',mv);addEventListener('mouseup',up)})}
/* ---------- mount ---------- */
A.mount=()=>{const root=$('arena');if(!root||root===mounted)return;const st=S.ST;if(!st||!st.attempt||st.attempt.status!=='live')return;mounted=root;ed=null;
  if(!cur||!st.problems.some(p=>p.id===cur))cur=st.problems[0].id;
  root.innerHTML=`<div class="a2h" id="a2h"></div><div class="a2w">${ico('warn',15)} Live updates are paused (reconnecting) — but your timer and submissions keep working normally. Verdicts appear automatically.</div>
<div class="a2s" id="a2s"><div class="a2l"><div class="a2tab"><span>Description</span></div><div class="a2lc" id="a2lc"></div><div class="a2lf"><span class="a2pill" id="a2pill"></span></div></div><div class="a2sp" id="a2sp"></div>
<div class="a2r"><div class="a2rtop" id="a2rtop"></div><div class="a2rh" id="a2rh"></div><div class="a2ed" id="a2ed"></div><div class="a2hs" id="a2hs"><i></i></div><div class="a2b" id="a2b"></div></div></div>
<div id="fso" class="fso" style="display:none"><div class="card" style="max-width:420px;text-align:center"><h2>Fullscreen required</h2><p class="mut" style="margin:12px 0 18px">This contest is proctored. Return to fullscreen to continue — exits are recorded.</p><button class="btn" onclick="CT.fsBack()">Return to fullscreen</button></div></div>
<div id="shr" class="a2shr"><span>|| &nbsp;lms.bmsce.in is sharing your screen.</span><button class="a2shb" onclick="document.getElementById('shr').style.display='none'">Stop sharing</button><a onclick="document.getElementById('shr').style.display='none'">Hide</a></div>`;
  hdr();statement();rh();loadEditor();bottom();layout();drag($('a2sp'),'x');drag($('a2hs'),'y')};
A.forget=()=>{cur=null;LR={};mounted=null;ed=null;busy='';bt='samples'};
/* ---------- actions used by buttons ---------- */
const go=id=>{cur=id;bt='samples';hdr();statement();rh();loadEditor();bottom()};
const idx=()=>S.ST.problems.findIndex(p=>p.id===cur);
Object.assign(CT,{go,
 prev(){const i=idx();if(i>0)go(S.ST.problems[i-1].id)},next(){const i=idx();if(i<S.ST.problems.length-1)go(S.ST.problems[i+1].id)},
 lang(v){const p=P();S.setD('L'+p.id,v);S.setD('LANG',v);ed.setLang(v);ed.setValue(codeOf(p,v));bottom()},
 bt(x){bt=x;bottom()},run:()=>act('run'),submit:()=>act('submit'),
 async custom(){if(busy)return;const p=P();busy='custom';bottom();const r=await window.api('POST',`${S.CP}/problems/${p.id}/custom`,{language:langOf(p.id),code:ed.getValue(),input:custom});busy='';const o=LR[p.id]=LR[p.id]||{};
   if(!r.ok){o.err=r.data.error;o.custom=null;if(r.status===403)S.load()}else{o.err=null;const d=r.data;o.custom=d.verdict==='Compilation Error'?{ce:d.compileError}:d.verdict==='System Error'?{sys:d.message}:d}bt='output';bottom()},
 back(){location.hash='contest/'+S.ST.contest.id},
 finishAsk(){const m=modal(`<h3>Finish contest?</h3><p class="mut" style="margin:10px 0 18px">You will not be able to re-enter the arena after finishing. Your submitted solutions are already saved.</p><div class="a2mb"><button class="a2hb" onclick="this.closest('.mdl2').remove()">Cancel</button><button class="a2fin" id="a2yes">${ico('send',14)} Finish</button></div>`);m.querySelector('#a2yes').onclick=()=>{m.remove();CT.finish(true)}},
 async history(){const m=modal('<h3>Submission history</h3><p class="mut">Loading…</p>');const r=await window.api('GET',S.CP+'/history');const rows=(r.data&&r.data.rows)||[];
   m.querySelector('.mdl2c').innerHTML=`<div class="a2mh"><h3>Submission history</h3><button class="a2ib" onclick="this.closest('.mdl2').remove()">✕</button></div>${rows.length?`<table class="a2tb"><tr><th>Problem</th><th>Verdict</th><th>Tests</th><th>Language</th><th>Time</th><th></th></tr>${rows.map(x=>`<tr><td><b>${esc(x.problem_id)}.</b> ${esc(x.title)}</td><td><span class="vd ${x.verdict==='Accepted'?'ok':'bad'}">${esc(x.verdict)}</span></td><td>${x.passed}/${x.total}</td><td>${esc(x.language)}</td><td>${S.when(x.created_at)}</td><td><button class="a2hb" onclick="CT.viewSub(${x.id})">View</button></td></tr>`).join('')}</table>`:'<p class="mut">No submissions yet.</p>'}`},
 async board(){const m=modal('<h3>Leaderboard</h3><p class="mut">Loading…</p>');const r=await window.api('GET',S.CP+'/leaderboard');const rows=(r.data&&r.data.rows)||[];
   m.querySelector('.mdl2c').innerHTML=`<div class="a2mh"><h3>Leaderboard</h3><button class="a2ib" onclick="this.closest('.mdl2').remove()">✕</button></div><table class="a2tb"><tr><th>Rank</th><th>Name</th><th>Score</th></tr>${rows.slice(0,15).map(x=>`<tr class="${x.you?'you':''}"><td>#${x.rank}</td><td>${esc(x.name)}${x.you?' (you)':''}</td><td>${x.score}</td></tr>`).join('')}</table>`},
 resetCode(){const p=P(),l=langOf(p.id);if(!confirm('Reset your code for this problem to the starter template?'))return;S.setD(key(p,l),(p.starters&&p.starters[l])||'');ed.setValue((p.starters&&p.starters[l])||'')},
 font(d){font=font>=18?12:font+1;try{localStorage.setItem('lmsFont',font)}catch(e){}ed&&ed.setFont(font);S.toast('Editor font size: '+font+'px')},
 maxi(){$('a2s').classList.toggle('maxed')}});
document.addEventListener('keydown',e=>{if(!mounted||!$('arena'))return;if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();e.shiftKey?CT.submit():CT.run()}else if((e.ctrlKey||e.metaKey)&&e.key==='['){e.preventDefault();CT.prev()}else if((e.ctrlKey||e.metaKey)&&e.key===']'){e.preventDefault();CT.next()}});
render();
})();

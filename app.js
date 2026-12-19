const TOK={get(){try{return localStorage.getItem('lmsToken')}catch(e){return window._tok||null}},set(v){window._tok=v;try{localStorage.setItem('lmsToken',v)}catch(e){}},clear(){window._tok=null;try{localStorage.removeItem('lmsToken');localStorage.removeItem('lmsUser')}catch(e){}}};
const NAME=()=>{try{return JSON.parse(localStorage.getItem('lmsUser')).name||'Student'}catch(e){return'Student'}};
const EMAIL=()=>{try{return JSON.parse(localStorage.getItem('lmsUser')).email||''}catch(e){return''}};
const INIT=()=>NAME().split(/\s+/).map(w=>w[0]||'').join('').slice(0,2).toUpperCase();
const TOP=[['dashboard','Dashboard','home']];
const NAV=[["ACADEMIC",[["courses","My Courses","book"],["join","Join Course","userplus"],["assignments","Assignments","filecode"],["quizzes","Quizzes","clip"],["session","Join Session","video"]]],
["COMPETITIVE",[["problems","Assigned Problems","puzzle"],["contests","Contests","swords"],["submissions","My Submissions","history"],["leaderboard","Leaderboard","trophy"],["skills","Skill Analytics","line"],["coding","Coding Analytics","bars"],["interviews","AI Interviews","mic"]]],
["CAREER & PLACEMENT",[["prs","My PRS","bars2"],["competency","Competency Graph","network"],["studio","Career Studio","compass"],["psycho","Psychometric Profile","brain"],["aptitude","Aptitude Profile","gauge"],["projects","My Projects","folder"],["company","Company Prep","building"],["collab","Project Collaboratory","puzzle"]]],
["READINESS ARENA",[["industry","Industry Readiness","sparkles"],["verify","Verification Lab","shieldcheck"],["arena","Coding Arena","cpu"],["app","App Arena","boxes"],["spec","Spec Studio","filetext"],["design","Design Round","network"],["security","Security & AI","shieldalert"]]]];
const side=document.getElementById('side'),view=document.getElementById('view');
const head=(t,s)=>`<h1 class="ph">${t}</h1><p class="ps">${s}</p>`;
const SEL=(l,w)=>`<span class="sel" style="width:${w||120}px">${l}${ico('chevdown',14)}</span>`;
const stat=(bg,rgb,t,v,f,i)=>`<div class="stat" style="background:${bg};box-shadow:0 8px 32px rgba(${rgb},.22)"><div class="srow"><div><div class="st">${t}</div><div class="sv">${v}</div></div><span class="sico">${i}</span></div><div class="sf">${f}</div></div>`;
const crsList=[
  {id:'pr',code:"PR",title:"Placement Readiness System -2024-2028 BATCH",author:"Manjunath D R",init:"M",bg:"#3b4252",grad:"linear-gradient(135deg,#0d9188,#0e7690)",tag:"Quantitative Aptitude & Reasoning",desc:"",xp:"1000 XP",lessons:3,students:3348,status:"Completed",pct:100,enrolled:true},
  {id:'cc',code:"CC",title:"Competitive Coding",author:"Shravya A R",init:"S",bg:"#7c5cbf",grad:"linear-gradient(135deg,#079466,#105331)",tag:"Data Structures",desc:"",xp:"100 XP",lessons:1,students:1476,status:"In Progress",pct:99,enrolled:true},
  {id:'es',code:"ES",title:"Environmental Studies",author:"Dr.Manjunath S V",init:"D",bg:"#18212f",grad:"linear-gradient(135deg,#069465,#105431)",tag:"",desc:"An interdisciplinary study of environmental systems, resource management, and global sustainability.",xp:"0 XP",lessons:3,students:3365,status:"In Progress",pct:62,enrolled:false}
];
let CRS_TAB='all',CRS_Q='',CRS_SORT='new';
const LVL=(b,i,a,e)=>[b&&`<em class="lv b">Beginner ${b}</em>`,i&&`<em class="lv i">Intermediate ${i}</em>`,a&&`<em class="lv a">Advanced ${a}</em>`,e&&`<em class="lv e">Expert ${e}</em>`].filter(Boolean).join('');
const topics=[["Basics & Math","Silver","Loops, number theory and simulation — the warm-up before data structures.","2/2",2,LVL(1,1),""],["Arrays","Bronze","Traversal, prefix sums, in-place tricks and matrix walks.","4/4",4,LVL(4),"Basics & Math"],["Hashing","Bronze","Maps and sets for O(1) lookups and frequency counting.","5/5",5,LVL(5),"Arrays"],["Two Pointers & Sliding Window","Bronze","Shrink O(n²) scans to a single pass over sorted or windowed data.","2/2",2,LVL(2),"Arrays, Sorting & Binary Search"],["Sorting & Binary Search","Silver","Order the data, then halve the search space.","3/3",3,LVL(2,1),"Arrays"],["Strings","Bronze","Parsing, matching and transforming text.","3/3",3,LVL(3),"Arrays, Hashing"],["Linked Lists","Silver","Pointer manipulation: reversal, cycles, merging.","11/11",11,LVL(10,1),"Basics & Math"],["Stacks & Queues","Silver","Monotonic stacks, next-greater problems and BFS-style queues.","24/24",24,LVL(19,5),"Arrays, Linked Lists"],["Bit Manipulation","Silver","Masks, XOR tricks and subset enumeration by bits.","2/2",2,LVL(1,1),"Basics & Math"],["Trees & BST","Platinum","Traversals, depth/diameter, BST invariants.","3/3",3,LVL(0,1,1,1),"Linked Lists"],["Greedy","Silver","Locally optimal choices that stay globally optimal.","9/9",9,LVL(8,1),"Sorting & Binary Search"],["Graphs","Platinum","BFS/DFS, shortest paths, topological order, union-find.","14/14",14,LVL(2,4,6,2),"Trees & BST, Stacks & Queues"],["Dynamic Programming","Platinum","Overlapping subproblems: 1-D, 2-D, knapsack and string DP.","4/4",4,LVL(1,1,1,1),"Arrays"],["Advanced Data Structures","Gold","Segment trees, Fenwick trees, sparse tables, sweep line.","1/1",1,LVL(0,0,1),"Trees & BST, Arrays"],["Other","Bronze","Problems whose topic is not tagged yet.","6/6",6,LVL(6),""]];

const P={
dashboard:()=>`<h1 class="h1">Good afternoon, ${NAME()}! 👋</h1><p class="sub16">Afternoon grind — keep that learning streak alive.</p>
<div class="lvl"><div class="row"><div class="lvl-l"><span class="star">${ico('star',24)}</span><div><div class="lvl-t"><b>Level 8</b><span class="eng">Architect</span></div><div class="lvl-s">4415 XP to next level</div></div></div><div style="text-align:right"><div class="xp-o">8,085 XP</div><div class="xp-l">TOTAL EXPERIENCE</div></div></div>
<div class="row lvl-r"><span>7,500 XP</span><span>12,500 XP</span></div><div class="bar12"><i style="width:11.7%"></i></div></div>
<div class="g4">${stat('linear-gradient(135deg,#eab308,#ea580c)','234,179,8','Total XP','8,085','Level 8',ico('trophy',26))}${stat('linear-gradient(135deg,#f97316,#dc2626)','249,115,22','Current Streak','0 days','Keep it up! 🔥',ico('flame',26))}${stat('linear-gradient(135deg,#3b82f6,#0891b2)','59,130,246','Courses','2','Active enrollments',ico('book',26))}${stat('linear-gradient(135deg,#10b981,#16a34a)','16,185,129','Assignments','0/0','0 pending',ico('target',26))}</div>
<div class="dcols"><div><div class="dc-card"><div class="dc-h"><span class="dc-i">${ico('book',14)}</span><b>My Courses</b><a class="dc-va" href="#courses">View all ${ico('arrowright',12)}</a></div>${crsList.map(c=>`<div class="dc-it" onclick="location.hash='courses'" style="cursor:pointer"><div class="dc-ic" style="background:${c.grad}">${c.code}</div><div class="dc-tx"><div class="dc-t1"><b>${c.title}</b><span class="dc-pill" style="margin-left:auto">${ico('checkcircle',12)}${c.status}</span></div><div class="dc-t2">${c.author}</div><div class="dc-t3"><span>${c.lessons} lessons</span><span>${c.pct}%</span></div><div class="dc-bar"><i style="display:block;height:100%;width:${c.pct}%;background:#26b2f2;border-radius:3px"></i></div><div class="dc-t4">Revisit lessons and materials any time</div></div></div>`).join('')}</div>
<div class="ra-card"><h2>${ico('activity',20)} Recent Activity</h2><div class="ra-l">${[["Solved \"Delivery Routes\"","Beginner coding problem","2h ago",0],["Solved \"Prices in a Range\"","Beginner coding problem","3h ago",0],["Solved \"Trim a Sorted Doubly Linked List\"","Advanced coding problem","5d ago",0],["Solved \"Ladder Climbing Routes\"","Intermediate coding problem","5d ago",0],["Completed \"CIE 2 A to K Section December 2026\"","Score: 100", "11d ago",100],["Completed \"CIE 1 (Session 1 : 4:00 PM- 4:45 PM)\"","Score: 84%","19d ago",84],["Completed \"Module 02\"","Score: 100%","29d ago",100]].map(a=>`<div class="ra-r ${a[3]?'sc':''}"><span class="ra-ic ${a[3]?'bl':''}">${ico(a[3]?'checkcircle':'code',14)}</span><div class="ra-m"><b>${a[0]}</b><div class="ra-s">${a[1]}</div>${a[3]?`<span class="ra-p">Score: ${a[3]}</span>`:''}</div><span class="ra-t">${a[2]}</span></div>`).join('')}</div></div></div>
<div><div class="ch-card" onclick="location.hash='problems'" style="cursor:pointer"><div class="row"><b class="ch-t">${ico('target',18)} TODAY'S CHALLENGE</b><span class="ch-d">${ico('zap',12)} +100 pts</span></div><h3>Weather App: Days Until Warmer</h3><span class="ch-a">ADVANCED</span><div class="ch-b">${ico('checkcircle',16)} Review Solution</div></div>
<div class="st-card"><div class="st-h">${ico('flame',20)} <b>Current Streak</b></div><div class="st-c"><div class="st-n">0<span>days</span></div><i class="st-f">${ico('flame',16)}</i></div><div class="days">${'SMTWTFS'.split('').map((d,i)=>`<span class="${i==6?'on':''}">${d}</span>`).join('')}</div><div class="st-fr">${ico('snow',14)}<span>One missed day per week is covered by a streak freeze.</span></div>
<div class="st-ls"><div>${ico('award',16)} Longest<b>2 days</b></div><div>${ico('calendar',16)} Started<b>Nov 28</b></div></div>
<div class="st-w"><div class="row"><span class="stw-l">This week</span><span class="stw-r">${ico('target',16)}<span class="st-sel">No weekly goal ${ico('chevdown',14)}</span></span></div><p>Set a target and earn a bonus when you hit it. 10 solved so far this week.</p></div></div>
<div class="lb-card"><div class="row"><b class="lb-t"><span class="lb-i">${ico('trophy',16)}</span> XP Leaderboard</b><a class="dc-va" href="#leaderboard">Full board ${ico('arrowright',12)}</a></div>${[["🥇","JM","Jayanth M M","8,497","#8d53f3"],["🥈","MR",INIT(),NAME(),"8,085","#3085e7"],["🥉","NS","Neha Kumari","7,747","#11b475"],["4️⃣","MV","Makkena","7,722","#f76920"],["5️⃣","SH","Shaistha","7,697","#ea3f88"]].map(l=>`<div class="lb-r"><span class="lb-m">${l[0]}</span><span class="av" style="background:${l[4]}">${l[1]}</span><span class="lb-n">${l[2]}</span><b>${l[3]} XP</b></div>`).join('')}</div>
<div class="qa-card"><b>Quick Actions</b><a href="#contest/cie3-ak" class="qa">${ico('swords',16)} CIE 3 A to K Section (19 Dec)</a><a href="#contest/cie3-lv" class="qa">${ico('swords',16)} CIE 3 L to V Section (19 Dec)</a><a href="#contests" class="qa">${ico('trophy',16)} Browse all contests</a><a href="#problems" class="qa">${ico('puzzle',16)} Practice problems</a><a href="#quizzes" class="qa">${ico('clip',16)} Take a quiz</a></div></div></div>`,

courses:()=>{
  const list=crsList.filter(c=>(CRS_TAB==='all'||c.enrolled)&&(!CRS_Q||c.title.toLowerCase().includes(CRS_Q.toLowerCase())||c.tag.toLowerCase().includes(CRS_Q.toLowerCase())));
  if(CRS_SORT==='xp')list.sort((a,b)=>parseInt(b.xp)-parseInt(a.xp));
  return`${head('Courses','Browse and enroll in courses to start learning')}<div class="ctabs"><span class="${CRS_TAB==='all'?'on':''}" onclick="APP.crsTab('all')">${ico('book',16)}All Courses</span><span class="${CRS_TAB==='my'?'on':''}" onclick="APP.crsTab('my')">${ico('grad',16)}My Courses</span></div>
<div class="row" style="margin-bottom:24px;align-items:center;gap:12px"><div class="sbx big" style="width:448px">${ico('search',16)}<input class="sinp" value="${CRS_Q.replace(/"/g,'&quot;')}" placeholder="Search courses..." oninput="APP.crsQ(this.value)"></div><select class="sel big" style="width:158px" onchange="APP.crsSort(this.value)"><option value="new" ${CRS_SORT==='new'?'selected':''}>Newest First</option><option value="xp" ${CRS_SORT==='xp'?'selected':''}>Highest XP</option></select></div>
<div class="kgrid">${list.map(c=>`<div class="kcard"><div class="kth"><span class="kdone ${c.status==='Completed'?'':'prog'}">${ico(c.status==='Completed'?'checkcircle':'play',14)}${c.status}</span><span class="kxp">${ico('staro',14)}${c.xp}</span><span class="kbook">${ico('book',44)}</span></div><div class="kbd">${c.tag?`<span class="kchip">${c.tag.replace('&','&amp;')}</span>`:''}<h3>${c.title}</h3>${c.desc?`<p>${c.desc}</p>`:`<div class="kprog"><div class="row"><span>Progress</span><b>${c.pct}%</b></div><div class="kbar"><i style="width:${c.pct}%"></i></div></div>`}<div class="kau"><span class="kav" style="background:${c.bg}">${c.init}</span><span>${c.author}</span><span class="kst">${ico('book',14)}${c.lessons} ${ico('users',14)}${c.students}</span></div></div></div>`).join('')}</div>`},

join:()=>`<div class="jc"><div class="jc-i">${ico('book',22)}</div><h2>Join a Course</h2><p class="jc-s">Enter the class code provided by your instructor</p><label for="jcode">Class Code</label><input id="jcode" class="li" style="text-align:center;font-family:'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase" maxlength="10" placeholder="Enter 6-character code"><button class="btn" style="margin-top:12px" onclick="APP.joinCourse()">Continue</button><p class="jc-f">Ask your instructor for the class code</p><p class="jc-f" style="margin-top:6px">Codes are case-insensitive</p></div>`,

assignments:()=>head('Assignments','Your assigned work')+`<div class="card mut">No assignments yet. Check <a href="#contests" style="color:var(--acc)">Contests</a> for live CIE 3 assessments.</div>`,

quizzes:()=>{
  const d=(window.CTX&&CTX.getD&&CTX.getD())||{};
  const qList=[
    {cid:'cie3-ak',t:'CCO CSE CIE 3 DEC 2026-BATCH-A-K Quiz 1',s:'Competitive Coding',g:'Graded',d:'CCO CSE CIE 3 DEC 2026-BATCH-A-K Quiz 1',qn:10,tm:'20 min',xp:20,st:'cie'},
    {cid:'cie3-lv',t:'CCO CSE CIE 3 DEC 2026-BATCH-L-V Quiz 1',s:'Competitive Coding',g:'Graded',d:'CCO CSE CIE 3 DEC 2026-BATCH-L-V Quiz 1',qn:10,tm:'20 min',xp:20,st:'cie'},
    {cid:'cie3-ak-q2',t:'CCO CSE CIE 3 DEC 2026-BATCH-A-K Quiz 2',s:'Competitive Coding',g:'Graded',d:'CCO CSE CIE 3 DEC 2026-BATCH-A-K Quiz 2',qn:20,tm:'20 min',xp:20,st:'sq'},
    {cid:'cie3-lv-q2',t:'CCO CSE CIE 3 DEC 2026-BATCH-L-V Quiz 2',s:'Competitive Coding',g:'Graded',d:'CCO CSE CIE 3 DEC 2026-BATCH-L-V Quiz 2',qn:20,tm:'20 min',xp:20,st:'sq'},
    {t:'Practice Quiz - 05',s:'Environmental Studies',g:'Graded',d:'',qn:20,tm:'',xp:20,sc:95,pass:70,st:'done'},
    {t:'Practice Quiz - 04',s:'Environmental Studies',g:'Graded',d:'',qn:20,tm:'',xp:20,sc:100,pass:70,st:'done'},
    {t:'Practice Quiz - 03',s:'Environmental Studies',g:'Practice',d:'',qn:20,tm:'',xp:20,sc:100,pass:70,st:'done'},
    {cid:'cie2',t:'CCO CSE CIE 2 DEC 2026-BATCH-A-K Quiz 1',s:'Competitive Coding',g:'Graded',d:'CCO CSE CIE 2 DEC 2026-BATCH-A-K Quiz 1',qn:10,tm:'20 min',xp:20,st:'cie'},
    {t:'PRS Pre-Aptitude',s:'Placement Readiness',g:'Graded',d:'Personal aptitude form for battery PRS_PRE_SEM3_T3_PA_V1_582256...',qn:70,tm:'90 min',xp:20,st:'await'},
    {t:'CIE 1 (Session 1 : 4:00 PM- 4:45 PM)',s:'Environmental Studies',g:'Graded',d:'Time Duration: The CIE duration is 45 minutes. Marks: The CIE consists of 25 questions of 1 mark each.',qn:25,tm:'60 min',xp:20,sc:84,pass:0,st:'done'},
    {t:'Practice Quiz - 02',s:'Environmental Studies • Natural Resources',g:'Practice',d:'',qn:20,tm:'',xp:20,sc:100,pass:70,st:'done'},
    {t:'Practice Quiz - 01',s:'Environmental Studies • Introduction to Environmental Studies',g:'Practice',d:'',qn:20,tm:'',xp:20,sc:90,pass:70,st:'done'}
  ];
  const qq=(window.QZ_Q||'').toLowerCase();
  const vis=qList.filter(q=>!qq||q.t.toLowerCase().includes(qq)||q.s.toLowerCase().includes(qq)||q.d.toLowerCase().includes(qq));
  return`${head('Quizzes','Test your knowledge and earn XP')}
<div class="row" style="margin-bottom:12px"><div class="sbx" style="width:448px">${ico('search',16)}<input id="qzq" class="sinp" value="${(window.QZ_Q||'').replace(/"/g,'&quot;')}" placeholder="Search quizzes..." oninput="window.QZ_Q=this.value;render();setTimeout(()=>{const i=document.getElementById('qzq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},0)"></div><div class="rsel"><span class="mut14">${vis.length} results</span>${SEL('Sort by',160)}</div></div>
<div class="frow">${ico('sliders',16)}${SEL('Type')}${SEL('Progress')}${SEL('PRS Activity')}${SEL('Course')}</div>
<div class="cgrid">${vis.map(q=>{
  const isCie=q.st==='cie'||q.st==='sq',doneCie=isCie&&!!d['quizDone_'+q.cid];
  const tot=d['quizTotal_'+q.cid]||q.qn||10;
  const sc=doneCie?Math.round(((d['quizScore_'+q.cid]||0)/tot)*100):q.sc;
  const badge=q.st==='await'?`<span class="qp aw">${ico('clock',11)} Awaiting Results</span>`:(isCie&&!doneCie)?`<span class="qp ns">${ico('clip',11)} Not Started</span>`:`<span class="qp">${ico('checkcircle',12)}${doneCie?'Completed':'Passed'}</span>`;
  const mid=q.st==='await'?`<div class="qs" style="margin-top:14px"><div class="row" style="justify-content:flex-start;gap:8px;color:#94a3b8;font-size:12.5px"><span>⊘</span><span>Scores pending instructor review</span></div></div>`:(q.st==='done'||doneCie)?`<div class="qs"><div class="row"><span>Your Score</span><b>${sc}%</b></div>${q.pass?`<small>Passing: ${q.pass}%</small>`:''}</div>`:'';
  const btn=(isCie&&!doneCie)?`<button class="qz-start" onclick="${q.st==='sq'?`Quiz.startStandalone('${q.cid}')`:`CT.enter('${q.cid}')`}">Start Quiz</button>`:(q.st==='cie'&&doneCie)?`<a class="cc-b" href="#contest/${q.cid}">View Contest</a>`:`<button class="cc-b" onclick="APP.reviewQuiz('${q.t.replace(/'/g,'')}',${sc||0},${q.pass||70},'${q.st}')">Review Answers</button>`;
  return`<div class="ccard qc"><div class="qh"><div class="ql"><b title="${q.t}">${q.t}</b><p class="cc-s">${q.s}</p></div><span class="qb">${badge}<span class="cc-c">${q.g}</span></span></div>${q.d?`<p class="cc-d qd">${q.d}</p>`:''}<div class="cc-st"><span>${ico('clip',16)}${q.qn} questions</span>${q.tm?`<span>${ico('clock',16)}${q.tm}</span>`:''}<span>${ico('trophy',16)}${q.xp} XP</span></div>${mid}${btn}</div>`;
}).join('')}</div>`;
},
quiz:()=>'<div id="arena" class="a2 qz-arena"></div>',

session:()=>`<div class="js"><div class="js-i">${ico('video',40)}</div><h1>Join Live Session</h1><p>Enter the room code provided by your instructor</p><div class="js-c"><label for="rcode">Room Code</label><div class="js-r"><input id="rcode" class="li" style="font-family:'JetBrains Mono',monospace;letter-spacing:.1em" placeholder="e.g., ABC12345"><button class="btn" style="width:auto;padding:0 20px;white-space:nowrap" onclick="APP.joinSession()">Check</button></div></div></div>`,

problems:()=>`<div class="pb"><div class="pb-l"><b>Late session, ${NAME()}</b><span>Today is already counted. Keep the flame lit.</span></div>
<div class="pb-t"><span class="pb-ic">${ico('flame',20)}</span><div><b>0 day streak</b><small>${ico('snow',11)} Freeze available</small></div></div>
<div class="pb-t pb-lv"><div class="row"><b>${ico('zap',13)} Level 8 · Architect</b><b>8,085 XP</b></div><div class="pb-bar"><i></i></div><small>4415 XP to Master</small></div>
<div class="pb-t"><span class="pb-ring">${ico('target',20)}</span><div><b style="font-size:15px">10 this week</b><small>No weekly goal set</small></div></div><span class="pb-cv">Classic view</span></div>
<div class="pgrid"><div><div class="pcard pdone"><div><span class="pc-k">${ico('trophy',13)} PATH COMPLETE</span><h2>Every assigned problem is done.</h2><p>Revisit your starred problems or join live CIE 3 contests.</p></div>
<div class="pdr"><div class="pdb"><span>${ico('flame',14)} Warm-up</span><small>Nothing left here.</small></div><div class="pdb"><span>${ico('swords',14)} Boss</span><small>Nothing left here.</small></div><div class="psp"><div class="row"><b>This week's sprint</b><span class="pz">${ico('zap',12)} +100</span></div><div class="pseg"><i></i><i></i><i></i><i></i><i></i></div><small>Sprint complete — bonus banked.</small></div></div></div>
<div class="row" style="margin:24px 0 16px"><b style="font-size:15px">Your world</b><span class="pseg2"><span class="on">${ico('route',14)} Path</span><span>${ico('network',14)} Map</span></span></div>
<div class="world"><div class="wn">${[["Basics","SILVER","#a3e635"],["Arrays","BRONZE","#38bdf8"],["Hashing","BRONZE","#22d3ee"],["Two Ptr","BRONZE","#2dd4bf"],["Sort/BS","SILVER","#34d399"],["Strings","BRONZE","#fbbf24"],["Linked","SILVER","#a3e635"]].map((n,i)=>`${i?'<i class="wl" style="background:'+n[2]+'"></i>':''}<div class="wnode"><span class="wr" style="border-color:${n[2]};box-shadow:0 0 18px ${n[2]}66"><span class="wd">${ico('check',14)}</span></span><b>${n[0]}</b><small>${n[1]}</small></div>`).join('')}</div></div>
<h3 class="yp">Your path <small>93/93 done</small><span class="sel" style="width:96px;margin-left:auto">${ico('sliders',14)} Refine ${ico('chevdown',14)}</span></h3>
${topics.map(t=>`<div class="topic" onclick="location.hash='contests'" style="cursor:pointer"><div class="ck">${ico('check',18)}</div><div class="tpm"><div><b>${t[0]}</b><span class="tier ${t[1]}">${ico('trophy',12)} ${t[1]}</span><span class="cnt">${t[4]} problems</span>${t[5]}</div><div class="tpd">${t[2]}</div>${t[6]?`<div class="tpb">${ico('link',12)} Builds on ${t[6]}</div>`:''}</div><span class="tpr">${t[3]} ${ico('chevright',16)}</span></div>`).join('')}</div>
<div><div class="pcard pcls"><div class="row"><b class="pk">${ico('users',16)} CSE-2028-C</b><span class="ptop">${ico('medal',12)} Top 10%</span></div><p class="pks">71 students · you: 90 solved · 10 this week</p><div class="plh">${ico('trophy',12)} THIS WEEK'S LEADERS</div>${[["1","K","Kirti","49"],["2","A","Asif","21"],["3","J","Jahnavi","20"]].map(l=>`<div class="plr"><span>${l[0]}</span><i class="pav">${l[1]}</i><b>${l[2]}</b><em>${l[3]} this week</em></div>`).join('')}<p class="pnote">Only the top three are named. Your exact rank stays private, and students who turned off "Show on leaderboard" are never listed.</p></div>
<div class="pcard pbd"><div class="row"><b class="pk">${ico('award',16)} Badges</b><span class="mut14">2 earned</span></div><div class="pbg"><i>${ico('award',22)}</i><i>${ico('award',22)}</i></div></div>
<div class="pcard prv"><div class="row"><b class="pk">${ico('staro',16)} Revision list</b><span class="sel" style="width:60px;height:28px;padding:0 10px;justify-content:center">Focus</span></div><p class="pks" style="margin-top:8px">Star problems you want to come back to. They collect here.</p></div></div></div>`,

contests:()=>head('Contests','Compete in coding contests in real-time with leaderboards')+`<div class="card mut">Loading contests…</div>`,
submissions:()=>head('My Submissions','Every problem you have attempted')+`<div class="card mut">Loading submissions…</div>`,

leaderboard:()=>{const PL=[["Competitive", 58, "#f43f5e", "swords"], ["Academic Mastery", 159, "#6366f1", "grad"], ["Industry Readiness", 100, "#06b6d4", "sparkles"], ["Consistency", 13, "#f59e0b", "flame"], ["Community", 0, "#10b981", "msg"], ["Achievements", 28, "#a855f7", "award"]];return`<div class="lbo"><div class="lbh"><div><span class="lbt">${ico('sparkles',13)} BMSCE LMS Contribution Index</span><h1>Leaderboard</h1><p>One score for your entire footprint — competitive, mastery, readiness, consistency, community &amp; achievements, verified by integrity.</p></div><div class="lbs"><span class="lbtr">${ico('trophy',72)}</span><div class="lbsc"><div class="row" style="justify-content:center;gap:8px"><span class="slv">SILVER</span><span style="color:#34d399">${ico('shieldcheck',16)}</span></div><b>358</b><div class="lbr">Global rank <strong>#184</strong> / 9506 <span>${ico('uparrow',12)} Top 3%</span></div></div></div></div>
<div class="lbg"><div class="lcard"><h3>Pillar profile</h3><p>You vs cohort median</p><svg viewBox="0 0 300 250" class="radar"><g fill="none" stroke="#252e47"><polygon points="150,35 225,78 225,162 150,205 75,162 75,78"/><polygon points="150,78 187,99 187,141 150,162 113,141 113,99"/></g><g stroke="#252e47"><line x1="150" y1="120" x2="150" y2="35"/><line x1="150" y1="120" x2="225" y2="78"/><line x1="150" y1="120" x2="225" y2="162"/><line x1="150" y1="120" x2="150" y2="205"/><line x1="150" y1="120" x2="75" y2="162"/><line x1="150" y1="120" x2="75" y2="78"/></g><polygon points="140,112 218,88 190,168 150,150 125,138 122,118" fill="rgba(168,85,247,.45)" stroke="#c084fc"/><g fill="#94a3b8" font-size="10" text-anchor="middle"><text x="150" y="26">Competitive</text><text x="258" y="76">Academic Ma</text><text x="258" y="172">Industry Read</text><text x="150" y="222">Consistency</text><text x="42" y="172">Community</text><text x="40" y="76">Achievements</text></g></svg></div>
<div class="lcard"><h3>How your 358 is built</h3><p>Points each pillar contributes (after integrity)</p><div class="lbar">${PL.map(x=>`<i style="flex:${x[1]};background:${x[2]}"></i>`).join('')}</div>${PL.map(x=>`<div class="lpr"><span class="lpi" style="background:${x[2]}26;color:${x[2]}">${ico(x[3],14)}</span><b>${x[0]}</b><em>${x[1]}</em></div>`).join('')}</div>
<div class="lcard"><div class="row"><b class="lmul">${ico('shieldcheck',16)} Integrity multiplier</b><span class="mono mut">×0.85</span></div><div class="mbar"><i style="width:85%"></i></div><p style="margin-top:8px">Proctoring &amp; plagiarism scale your whole score. Verified work counts full.</p><div class="lpr2"><div class="row"><b>${ico('target',16)} Placement Readiness</b><span class="chipc">Private</span></div><div class="pr15"><b>15</b><span class="mono">/ 100</span></div><p>Visible only to you — never ranked publicly.</p></div><b class="lam">Activity momentum · 8 weeks</b><svg viewBox="0 0 300 80" class="mom"><path d="M0 78 C40 78 60 70 90 70 S130 8 160 8 S200 74 230 76 S280 40 300 60 L300 80 L0 80Z" fill="rgba(168,85,247,.25)" stroke="#c084fc"/></svg></div></div></div>`}};

const gen=(t,sub,stats,rows)=>`${head(t,sub)}<div class="g4">${stats.map((x,i)=>`<div class="card" style="margin:0"><div class="mut">${x[0]}</div><b style="font-size:28px;color:${['#22b0f5','#22c55e','#f97316','#a855f7'][i%4]}">${x[1]}</b><div class="mut">${x[2]}</div></div>`).join('')}</div><div class="card" style="margin-top:20px">${rows.map(r=>`<div class="act"><div><b>${r[0]}</b><span class="mut">${r[1]}</span></div><button class="tag" style="border:0;cursor:pointer" onclick="location.hash='${r[3]||'contests'}'">${r[2]}</button></div>`).join('')}</div>`;
Object.assign(P,{
skills:()=>gen('Skill Analytics','Your strengths across topics',[["Problems solved",93,"of 93 assigned"],["Topics mastered",14,"of 14"],["Best topic","Graphs","14/14"],["Level","8","Architect"]],topics.slice(0,8).map(t=>[t[0],t[2],t[3],'problems'])),
coding:()=>gen('Coding Analytics','Submissions, languages and activity',[["Submissions",110,"practice + contest"],["Accepted",95,"AC at least once"],["Language","Python","most used"],["This week",10,"solved"]],[["Delivery Routes","Python · 42ms","View Submissions","submissions"],["Prices in a Range","Python · 65ms","View Submissions","submissions"],["Biggest Friend Group","Python · 80ms","View Submissions","submissions"]]),
interviews:()=>gen('AI Interviews','Practice mock interviews with AI',[["Interviews",0,"completed"],["Avg score","—","no data"],["Upcoming",0,"scheduled"],["Streak",0,"days"]],[["Technical Round – DSA","30 min","Open Contests","contests"],["HR Round","20 min","Open Profile","profile"]]),
prs:()=>gen('My PRS','Placement Readiness Score (private)',[["PRS",15,"/ 100"],["Industry",100,"points"],["Aptitude","—","pending"],["Projects",0,"added"]],[["Complete aptitude profile","+10 PRS","Go","aptitude"],["Add a project","+15 PRS","Go","projects"]]),
competency:()=>gen('Competency Graph','Skills mapped to industry roles',[["Skills",14,"tracked"],["Strong",6,"topics"],["Gaps",3,"topics"],["Roles",4,"matched"]],[["Data Structures","Strong","92%","problems"],["Graphs","Strong","88%","problems"],["System Design","Gap","20%","design"]]),
studio:()=>gen('Career Studio','Resume, roles and opportunities',[["Resume","Draft","60% done"],["Roles",4,"matched"],["Applications",0,"sent"],["Offers",0,"received"]],[["Software Engineer Intern – Bangalore","Match 82%","Prep","company"],["SDE Intern – Hyderabad","Match 78%","Prep","company"]]),
psycho:()=>gen('Psychometric Profile','Personality and work-style assessment',[["Status","Pending","not taken"],["Duration","25 min","approx"],["Questions",120,"total"],["Result","—","after test"]],[["Start assessment","Private to you","Contests","contests"]]),
aptitude:()=>gen('Aptitude Profile','Quant, logical and verbal reasoning',[["Quant","—","pending"],["Logical","—","pending"],["Verbal","—","pending"],["Overall","—","pending"]],[["Placement Readiness System","Completed course","100%","courses"]]),
projects:()=>gen('My Projects','Showcase what you have built',[["Projects",0,"added"],["Verified",0,"by mentors"],["Stars",0,"received"],["Skills",0,"tagged"]],[["Campus Coding Judge","Full-stack LMS project","Collaborate","collab"]]),
company:()=>gen('Company Prep','Company-wise questions and roadmaps',[["Companies",25,"available"],["Prepared",0,"started"],["Questions",500,"curated"],["Mock tests",12,"available"]],[["Amazon","DSA + Leadership","Open","problems"],["Microsoft","DSA + Design","Open","problems"],["Google","DSA","Open","problems"]]),
collab:()=>gen('Project Collaboratory','Team up with peers on projects',[["Teams",0,"joined"],["Open",8,"projects"],["Requests",0,"pending"],["Mentors",5,"available"]],[["Campus Event Planner","Needs 2 devs","Open","projects"],["Study Buddy App","Needs 1 designer","Open","projects"]]),
industry:()=>gen('Industry Readiness','Skills employers expect',[["Score",100,"points"],["Tasks",6,"done"],["Badges",2,"earned"],["Level","Silver","tier"]],[["Git & GitHub","Core skill","Done","problems"],["SQL basics","Core skill","Done","problems"]]),
verify:()=>gen('Verification Lab','Verify your skills under proctoring',[["Verified",0,"skills"],["Integrity","×0.85","multiplier"],["Pending",0,"tests"],["Flags",0,"raised"]],[["Verify DSA skills (CIE 3)","Proctored test","Open Contests","contests"]]),
arena:()=>gen('Coding Arena','Timed coding rounds',[["Live Rounds",4,"CIE 1, CIE 2 & CIE 3"],["Sections","A–K & L–V","19 Dec 2026"],["Problems","4 per contest","100 pts each"],["Proctored","BASIC","Fullscreen"]],[["CIE 3 A to K Section December 2026","19 Dec 2026 · 4 problems","Enter Contest","contest/cie3-ak"],["CIE 3 L to V Section December 2026","19 Dec 2026 · 4 problems","Enter Contest","contest/cie3-lv"],["CIE 2 A to K Section December 2026","05 Dec 2026 · 4 problems","View Details","contest/cie2"]]),
app:()=>gen('App Arena','Build small apps against a spec',[["Apps",0,"built"],["Score","—",""],["Open",3,"challenges"],["Time","2h","per round"]],[["Todo App","Frontend challenge","Open","arena"]]),
spec:()=>gen('Spec Studio','Turn requirements into specs',[["Specs",0,"written"],["Reviewed",0,""],["Open",2,"tasks"],["Score","—",""]],[["Write a PRD for a library app","Practice","Open","arena"]]),
design:()=>gen('Design Round','System and low-level design practice',[["Rounds",0,"done"],["Score","—",""],["Open",4,"problems"],["Time","45m","per round"]],[["Design URL shortener","System design","Open","arena"]]),
security:()=>gen('Security & AI','Secure coding and AI safety basics',[["Modules",0,"done"],["Quizzes",0,"taken"],["Open",5,"modules"],["Badges",0,""]],[["OWASP Top 10","Module 1","Open","quizzes"]]),
profile:()=>`${head('My Profile','Your account details')}<div class="card"><div class="row" style="justify-content:flex-start;gap:16px"><span class="av" style="width:64px;height:64px;background:#3b82f6;font-size:22px">${INIT()}</span><div><b style="font-size:20px">${NAME()}</b><div class="mut">${EMAIL()} · CSE-2028-C · BMSCE</div></div></div></div>`
});

window.APP={
  crsTab(t){CRS_TAB=t;render()},
  crsQ(v){CRS_Q=v;render();const inp=document.querySelector('.sinp');if(inp){inp.focus();inp.setSelectionRange(v.length,v.length)}},
  crsSort(v){CRS_SORT=v;render()},
  joinCourse(){const el=document.getElementById('jcode');const v=(el?el.value:'').trim().toUpperCase();if(v.length<4)return window.CT&&CT.toast('Enter a valid class code (at least 4 characters)');window.CT&&CT.toast('Enrolled in course '+v+'!');location.hash='courses'},
  joinSession(){const el=document.getElementById('rcode');const v=(el?el.value:'').trim().toUpperCase();if(!v)return window.CT&&CT.toast('Enter a room code first');window.CT&&CT.toast('Checking room '+v+' — no live instructor session right now')},
  openSearch(){
    let m=document.getElementById('cmdk');
    if(m){m.remove();return}
    const items=[
      ['Dashboard','dashboard','Go to home overview'],
      ['Contests','contests','All coding contests'],
      ['CIE 3 A to K Section December 2026','contest/cie3-ak','19 Dec 2026 · 4 problems'],
      ['CIE 3 L to V Section December 2026','contest/cie3-lv','19 Dec 2026 · 4 problems'],
      ['CIE 2 A to K Section December 2026','contest/cie2','05 Dec 2026 · 4 problems'],
      ['CIE 1 5C 5P 4th NOV 2026','contest/cie1','04 Nov 2026 · 6 problems'],
      ['My Courses','courses','Browse and view enrolled courses'],
      ['My Submissions','submissions','View submission history & code'],
      ['Assigned Problems','problems','Topic paths & practice'],
      ['Quizzes','quizzes','Graded & practice quizzes'],
      ['Leaderboard','leaderboard','Global contribution index'],
      ['My Profile','profile','Account details & sign out']
    ];
    m=document.createElement('div');m.id='cmdk';m.className='mdl2';
    m.onclick=e=>{if(e.target===m)m.remove()};
    m.innerHTML=`<div class="mdl2c" style="max-width:540px"><div class="a2mh"><h3>Quick Jump</h3><button class="a2ib" onclick="this.closest('.mdl2').remove()">✕</button></div><input id="cmdq" class="li" placeholder="Type a contest or page name…" style="margin-bottom:12px"><div id="cmdres" style="max-height:50vh;overflow-y:auto"></div></div>`;
    document.body.appendChild(m);
    const draw=(q='')=>{
      const ql=q.toLowerCase();
      document.getElementById('cmdres').innerHTML=items.filter(x=>!ql||x[0].toLowerCase().includes(ql)||x[2].toLowerCase().includes(ql)).map(x=>`<a class="qa" style="justify-content:space-between" href="#${x[1]}" onclick="document.getElementById('cmdk').remove()"><span><b>${x[0]}</b></span><span class="mut">${x[2]}</span></a>`).join('')||'<p class="mut">No matches.</p>';
    };
    draw();
    const qEl=document.getElementById('cmdq');qEl.focus();qEl.oninput=()=>draw(qEl.value);
  },
  notif(){
    window.CT&&CT.toast('3 updates: CIE 3 A–K & L–V (19 Dec 2026) are live!');
  },
  reviewQuiz(title,sc,pass,st){
    const m=document.createElement('div');m.className='mdl2';
    m.onclick=e=>{if(e.target===m)m.remove()};
    const body=st==='await'
      ?`<div class="qs" style="margin:8px 0 14px"><div class="row"><span>Status</span><b style="color:#60a5fa">Awaiting Results</b></div><small>Scores pending instructor review</small></div><p class="mut" style="font-size:13px;line-height:1.5">Your responses have been recorded and will be available for review once released by the instructor.</p>`
      :`<div class="qs" style="margin:8px 0 14px"><div class="row"><span>Your Score</span><b>${sc}%</b></div><small>Passing: ${pass}% · Status: Passed</small></div><p class="mut" style="font-size:13px;line-height:1.5">All submitted responses for this quiz have been graded and recorded on your profile.</p>`;
    m.innerHTML=`<div class="mdl2c" style="width:min(480px,92vw)"><div class="a2mh"><b>${title}</b><button class="a2ib" onclick="this.closest('.mdl2').remove()">✕</button></div>${body}</div>`;
    document.body.appendChild(m);
  }
};

const COLL=new Set();
function sideHTML(act,r){const L=n=>`<a href="#${n[0]}" class="${n[0]==act?'on':''}">${ico(n[2])}<span>${n[1].replace('&','&amp;')}</span></a>`;
return`<div class="logo" onclick="location.hash='dashboard'" style="cursor:pointer"><i>${ico('codexml',18)}</i><span>BMSCE LMS</span></div><nav class="snav">`+TOP.map(L).join('')+NAV.map(g=>{const has=g[1].some(n=>n[0]==act),open=!COLL.has(g[0]);return`<div class="grp ${has?'act':''}" onclick="toggleGrp('${g[0]}')">${has?'<i class="gd"></i>':''}${g[0].replace('&amp;','&')}<span class="chv ${open?'':'cl'}">${ico('up',14)}</span></div>`+(open?g[1].map(L).join(''):'')}).join('')+`</nav><div class="sfoot">${L(['profile','My Profile','user']).replace(`class="${'profile'==act?'on':''}"`,`class="${r=='profile'?'on':''}"`)}</div>`}
window.toggleGrp=g=>{COLL.has(g)?COLL.delete(g):COLL.add(g);const r=(window.ROUTE||'dashboard').split('/')[0];side.innerHTML=sideHTML(r=='contest'?'contests':r,r)};
document.querySelector('header').innerHTML=`<button class="hamb" onclick="document.body.classList.toggle('nav-open')" aria-label="Menu">${ico('menu',20)}</button><div class="search" onclick="APP.openSearch()" style="cursor:pointer"><span class="sl">${ico('search',16)} Search...</span><kbd>⌘ K</kbd></div><div class="sp"></div><span class="pill o" title="Current streak">${ico('flame',16)} 0 day streak</span><span class="pill y" title="Total XP">${ico('coins',16)} 8085</span><span class="hi" style="cursor:pointer" onclick="CT.toast('Dark theme active')" title="Theme">${ico('moon',18)}</span><span class="bell" style="cursor:pointer" onclick="APP.notif()" title="Notifications">${ico('bell',18)}<b>3</b></span><span class="hbar"></span>`;

function render(){
  const au=TOK.get();
  let full=location.hash.slice(1)||(au?'dashboard':'landing');
  if(!location.hash)history.replaceState(null,'','#'+full);
  if(!au&&!/^(landing|login)/.test(full)){
    if(full&&full!=='dashboard'){try{sessionStorage.setItem('lmsNext',full)}catch(e){}full='login';history.replaceState(null,'','#login')}
    else{full='landing';history.replaceState(null,'','#landing')}
  }
  if(au&&/^login/.test(full)){full='dashboard';history.replaceState(null,'','#dashboard')}
  const r=full.split('/')[0],act=r=='contest'?'contests':r=='quiz'?'quizzes':r;window.ROUTE=full;
  const isArena=/\/arena$/.test(full);
  const isSq=/^quiz\//.test(full);
  const st=window.CTX&&CTX.ST;
  const isQuiz=isSq||!!(isArena&&window.Quiz&&st&&st.attempt&&st.attempt.status==='live'&&!Quiz.isDone(full.split('/')[1]||st.contest.id,st.attempt.startedAt));
  if(!isArena&&window.Arena&&Arena.forget)Arena.forget();
  document.body.classList.toggle('arenaMode',isArena&&!isQuiz);
  document.body.classList.toggle('quizMode',isQuiz);
  document.body.classList.toggle('pub',r=='landing'||r=='login');
  side.innerHTML=sideHTML(act,r);
  view.innerHTML=(P[r]||P.dashboard)();
  scrollTo(0,0);
  if(window.afterRender)afterRender(full);
}
document.getElementById('tg').onclick=()=>document.body.classList.toggle('col');
addEventListener('hashchange',render);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&TOK.get()&&!document.body.classList.contains('arenaMode')&&!document.body.classList.contains('quizMode')){e.preventDefault();APP.openSearch()}});
document.addEventListener('click',e=>{
  if(document.body.classList.contains('quizMode')&&e.target.closest&&(e.target.closest('aside a')||e.target.closest('aside .logo')||e.target.closest('header .search'))){
    e.preventDefault();e.stopPropagation();window.CT&&CT.toast('Quiz lockdown active — submit the quiz before leaving.');return;
  }
  if(e.target.closest&&(e.target.closest('aside a')||e.target.closest('.scrim')))document.body.classList.remove('nav-open');
},true);
addEventListener('hashchange',()=>document.body.classList.remove('nav-open'));

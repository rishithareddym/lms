/* Landing page, sign-in page, sign-out. Talks to the backend API. */
(()=>{
const LOGO=`<span class="plogo"><i>${ico('codexml',18)}</i><span>BMSCE LMS</span></span>`;
const GH='<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>';
const SECT=[['approach','Our approach','AI that assists. People who decide.',[['AI does the routine','Drafting, grading support and reminders are automated.'],['Faculty keep judgement','Every grade, flag and decision stays with a person.'],['One source of truth','Courses, assessments and evidence live together.']]],
['what','What it does','Everything a department needs, in one platform.',[['Teaching','Courses, lessons, quizzes and live sessions.'],['Assessment','Proctored contests, CIEs and coding problems.'],['Placement readiness','Skill analytics, aptitude and AI interviews.']]],
['who','Who it’s for','Built for the whole department.',[['Students','Practice, compete and track your readiness.'],['Faculty','Create, run and review assessments faster.'],['HoDs & admins','See outcomes across batches and sections.']]],
['accr','Accreditation','Evidence collected as you teach.',[['CO–PO attainment','Mapped automatically from assessments.'],['Reports','NBA / NAAC-ready exports.'],['Audit trail','Every change is recorded and traceable.']]],
['trust','Trust & security','Integrity by design.',[['Proctoring','Fullscreen, tab and paste monitoring.'],['Access control','Role-based permissions for every user.'],['Privacy','Student data stays within the institution.']]]];
const toast=m=>window.CT&&CT.toast(m);
window.api=async(method,url,body)=>{const t=TOK.get();try{const r=await fetch('/api'+url,{method,headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  let d={};try{d=await r.json()}catch(e){}
  if(r.status===401&&t&&!url.startsWith('/auth/')){try{sessionStorage.setItem('lmsNext',location.hash.slice(1))}catch(e){}TOK.clear();window.CT&&CT.clear();location.hash='login';render()}
  return{ok:r.ok,status:r.status,data:d}}catch(e){return{ok:false,status:0,data:{error:'Cannot reach the server. Start it (see README) and open http://localhost:3000'}}}};
window.AUTH={mode:'in',busy:false,
 go(id){const e=document.getElementById('s-'+id);e&&e.scrollIntoView({behavior:'smooth'})},
 demo(){toast('Thanks! The BMSCE LMS team will reach out to schedule your walkthrough.')},
 eye(){const i=document.getElementById('pw'),b=document.getElementById('eye');i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'👁':'🙈'},
 swap(){AUTH.mode=AUTH.mode==='in'?'up':'in';render()},
 demoFill(){const em=document.getElementById('em'),pw=document.getElementById('pw');if(em&&pw){em.value='rishitha@bmsce.ac.in';pw.value='Student@123'}},
 async login(e){e.preventDefault();if(AUTH.busy)return;const up=AUTH.mode==='up',em=document.getElementById('em').value.trim(),pw=document.getElementById('pw').value,nm=up?document.getElementById('nm').value.trim():'',er=document.getElementById('lerr'),bt=document.getElementById('sb');
  if(up&&!nm){er.textContent='Enter your name.';return}
  if(!/^\S+@\S+\.\S+$/.test(em)){er.textContent='Enter a valid email address.';return}
  if(!pw){er.textContent='Enter your password.';return}
  er.textContent='';AUTH.busy=true;bt.textContent=up?'Creating account…':'Signing in…';
  const r=await api('POST',up?'/auth/register':'/auth/login',up?{name:nm,email:em,password:pw}:{email:em,password:pw});AUTH.busy=false;
  if(!r.ok){const e2=document.getElementById('lerr'),b2=document.getElementById('sb');if(e2)e2.textContent=r.data.error||'Something went wrong. Please try again.';if(b2)b2.textContent=up?'Create account':'Sign in';return}
  TOK.set(r.data.token);try{localStorage.setItem('lmsUser',JSON.stringify(r.data.user))}catch(x){}window.CT&&CT.clear();AUTH.mode='in';let nx='';try{nx=sessionStorage.getItem('lmsNext')||'';sessionStorage.removeItem('lmsNext')}catch(x){}location.hash=nx&&!/^(landing|login)/.test(nx)?nx:'dashboard';render()},
 async out(){await api('POST','/auth/logout',{});TOK.clear();window.CT&&CT.clear();location.hash='landing';render()}
};
P.landing=()=>{const au=TOK.get();return`<div class="land"><nav class="lnav">${LOGO}<div class="lmid">${SECT.map(s=>`<a onclick="AUTH.go('${s[0]}')">${s[1]}</a>`).join('')}</div>${au?'<a class="lsi" href="#contests">Contests</a>':'<a class="lsi" href="#login">Sign in</a>'}<button class="gbtn sm" onclick="${au?"location.hash='dashboard'":'AUTH.demo()'}">${au?'Go to Dashboard &nbsp;→':'Request a walkthrough &nbsp;→'}</button></nav>
<section class="hero2"><span class="aip">✨ AI that assists. People who decide.</span><h1>Teaching, assessment and accreditation in <span class="blu">one place</span></h1><p>A single platform for engineering departments — built so that AI carries the routine work, and your faculty keep every judgement that matters.</p><div class="hbt">${au?'<a class="gbtn" href="#dashboard" style="text-decoration:none">Open Dashboard &nbsp;→</a><a class="obtn" href="#contests">View Contests</a>':'<button class="gbtn" onclick="AUTH.demo()">Request a walkthrough &nbsp;→</button><a class="obtn" href="#login">Sign in</a>'}</div></section>
${SECT.map(s=>`<section class="lsec" id="s-${s[0]}"><h2>${s[1]}</h2><p class="mut">${s[2]}</p><div class="g3">${s[3].map(c=>`<div class="card"><b>${c[0]}</b><p class="mut" style="margin-top:8px">${c[1]}</p></div>`).join('')}</div></section>`).join('')}
<footer class="lfoot">© 2026 B.M.S. College of Engineering</footer></div>`};
P.login=()=>{const up=AUTH.mode==='up';return`<div class="lg"><div class="lgl"><form class="lcard" onsubmit="AUTH.login(event)"><h2>${up?'Create your account':'Welcome back'}</h2><p class="mut">${up?'Join BMSCE LMS to start practicing':'Enter your credentials to access your account'}</p>
${up?'<label>Full name</label><input id="nm" class="li" type="text" placeholder="Your name" autocomplete="name">':''}<label>Email</label><input id="em" class="li" type="text" placeholder="name@example.com" autocomplete="username">
<div class="row"><label>Password</label>${up?'':`<a class="fp" onclick="CT.toast('Contact your department admin to reset your password')">Forgot password?</a>`}</div><div class="pwb"><input id="pw" class="li" type="password" placeholder="••••••••" autocomplete="${up?'new-password':'current-password'}"><span id="eye" onclick="AUTH.eye()">👁</span></div>
<div id="lerr" class="lerr"></div><button id="sb" class="sbtn" type="submit">${up?'Create account':'Sign in'}</button>
${up?'':`<button type="button" class="btn2" style="margin-top:10px;font-size:12px" onclick="AUTH.demoFill()">Use Demo Student (rishitha@bmsce.ac.in)</button>`}
<div class="orc"><span>OR CONTINUE WITH</span></div>
<div class="g2s"><button type="button" class="ob" onclick="CT.toast('Google sign-in is not connected in this demo')"><b class="gg">G</b> Google</button><button type="button" class="ob" onclick="CT.toast('GitHub sign-in is not connected in this demo')">${GH} GitHub</button></div>
<p class="mut" style="text-align:center;margin-top:22px">${up?'Already have an account?':"Don't have an account?"} <a class="fp" style="color:var(--acc)" onclick="AUTH.swap()">${up?'Sign in':'Sign up'}</a></p></form></div>
<div class="lgr"><a href="#landing" style="text-decoration:none">${LOGO}</a><h1>Your engineering journey starts here.</h1><p class="mut">Master coding, complete AI interviews, and get hired. One platform for everything you need to succeed.</p>
${[[ico('target',22),'100+ Enterprise JDs','Train for specific roles','#3a2210','#fb923c'],[ico('brain',22),'20 AI Agents','Your personal coding tutor','#12301f','#4ade80'],[ico('award',22),'Live AI Interviews','Practice with voice AI','#14233f','#60a5fa']].map((f,i)=>`<div class="fc" style="margin-left:${i==1?32:0}px"><span style="background:${f[3]};color:${f[4]}">${f[0]}</span><div><b>${f[1]}</b><div class="mut">${f[2]}</div></div></div>`).join('')}
<div class="row lft"><span>© 2026 B.M.S. College of Engineering</span><span>Terms &nbsp;&nbsp; Privacy</span></div></div></div>`};
const old=P.profile;P.profile=()=>old()+`<button class="btn2" style="width:auto;padding:11px 22px" onclick="AUTH.out()">⎋ Sign out</button>`;
})();

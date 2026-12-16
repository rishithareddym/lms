'use strict';
/* Simulates N students at once. In-process server by default:  node --no-warnings loadtest.js [users]
   Against a running server:  BASE=http://localhost:3000 node loadtest.js 60 */
const N=+process.argv[2]||60;
if(!process.env.BASE)process.env.LMS_DB=':memory:';
const PY="import sys\nt=sys.stdin.read().split();n=int(t[0]);a=list(map(int,t[1:1+n]));print(max(a)-min(a))";
const CPPC='#include <bits/stdc++.h>\nusing namespace std;int main(){int n;cin>>n;int mx=INT_MIN,mn=INT_MAX;for(int i=0;i<n;i++){int x;cin>>x;mx=max(mx,x);mn=min(mn,x);}cout<<mx-mn<<endl;}';
const JAVA='import java.util.*;public class Main{public static void main(String[] a){Scanner s=new Scanner(System.in);int n=s.nextInt(),mx=Integer.MIN_VALUE,mn=Integer.MAX_VALUE;for(int i=0;i<n;i++){int x=s.nextInt();mx=Math.max(mx,x);mn=Math.min(mn,x);}System.out.println(mx-mn);}}';
const BAD="while True: pass";
(async()=>{let BASE=process.env.BASE,server;if(!BASE){({server}=require('./server'));await new Promise(r=>server.listen(0,r));BASE='http://localhost:'+server.address().port}
const call=async(m,p,b,t)=>{const t0=Date.now();try{const r=await fetch(BASE+p,{method:m,headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:b?JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch(e){}return{s:r.status,j,ms:Date.now()-t0}}catch(e){return{s:0,j:{error:e.message},ms:Date.now()-t0}}};
const stats={err:[],lat:{login:[],enter:[],run:[],submit:[],detail:[]},verdicts:{}};
const rec=(k,r)=>{stats.lat[k].push(r.ms);if(r.s!==200)stats.err.push(k+' '+r.s+' '+(r.j.error||''))};
const user=async i=>{const email=`load${i}_${Date.now()}@x.com`;
  let r=await call('POST','/api/auth/register',{name:'Load '+i,email,password:'secret123'});rec('login',r);if(r.s!==200)return;const tok=r.j.token;
  r=await call('POST','/api/contests/cie1/enter',{},tok);rec('enter',r);
  const kind=i%10===0?'java':i%4===0?'cpp':i%15===1?'bad':'py';const lang={java:'JAVA',cpp:'CPP',py:'PYTHON',bad:'PYTHON'}[kind],code={java:JAVA,cpp:CPPC,py:PY,bad:BAD}[kind];
  r=await call('POST','/api/contests/cie1/problems/A/run',{language:lang,code},tok);rec('run',r);
  r=await call('POST','/api/contests/cie1/problems/A/submit',{language:lang,code},tok);rec('submit',r);
  const want=kind==='bad'?'Time Limit Exceeded':'Accepted';stats.verdicts[kind+':'+r.j.verdict]=(stats.verdicts[kind+':'+r.j.verdict]||0)+1;
  if(r.j.verdict!==want)stats.err.push(`wrong verdict for ${kind}: ${r.j.verdict}`);
  r=await call('GET','/api/contests/cie1',undefined,tok);rec('detail',r);
  await call('POST','/api/contests/cie1/events',{type:'tab'},tok);await call('POST','/api/contests/cie1/finish',{},tok)};
const t0=Date.now();await Promise.all(Array.from({length:N},(_,i)=>user(i)));const total=(Date.now()-t0)/1000;
const pct=(a,p)=>a.length?a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))]:0;
console.log(`\n${N} users simultaneously — finished in ${total.toFixed(1)}s`);
for(const[k,a]of Object.entries(stats.lat))console.log(`  ${k.padEnd(7)} n=${String(a.length).padStart(3)}  median ${String(pct(a,.5)).padStart(6)}ms   p95 ${String(pct(a,.95)).padStart(6)}ms   max ${String(Math.max(0,...a)).padStart(6)}ms`);
console.log('  verdicts:',JSON.stringify(stats.verdicts));
const h=await call('GET','/api/health');console.log('  server alive after load:',h.s===200);
console.log(stats.err.length?'  ERRORS ('+stats.err.length+'): '+[...new Set(stats.err)].slice(0,8).join(' | '):'  errors: 0');
if(server){server.close();process.exit(stats.err.length||h.s!==200?1:0)}})();

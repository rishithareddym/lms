'use strict';
/* Problem bank. Hidden-test answers are computed by the reference solutions below (never sent to the browser). */
const rng=s=>()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
const T=s=>s.trim().split(/\s+/);
const refs={
A:i=>{const t=T(i).map(Number),a=t.slice(1,1+t[0]);let mx=-Infinity,mn=Infinity;for(const x of a){if(x>mx)mx=x;if(x<mn)mn=x}return String(mx-mn)},
B:i=>{const s=i.trim();return s===[...s].reverse().join('')?'YES':'NO'},
C:i=>{const t=T(i).map(Number),n=t[0],q=t[1],a=t.slice(2,2+n),p=[0n];for(const x of a)p.push(p[p.length-1]+BigInt(x));const o=[];for(let k=0;k<q;k++){const l=t[2+n+2*k],r=t[3+n+2*k];o.push(String(p[r]-p[l-1]))}return o.join('\n')},
D:i=>{const s=i.trim(),st=[],m={')':'(','}':'{',']':'['};for(const c of s){if('({['.includes(c))st.push(c);else if(st.pop()!==m[c])return'NO'}return st.length?'NO':'YES'},
E:i=>{const st=[];for(const t of T(i)){if(/^\d$/.test(t))st.push(BigInt(t));else{const b=st.pop(),a=st.pop();st.push(t==='+'?a+b:t==='-'?a-b:t==='*'?a*b:a**b)}}return'Evaluated Result = '+st.pop()},
F:i=>{const t=T(i).map(Number),c=t[0],m=t[1],buf=[];for(let k=0;k<m;k++){if(buf.length<c)buf.push(t[2+k]);else{buf.shift();buf.push(t[2+k])}}
  if(!buf.length)return'Buffer Empty';const s=buf.reduce((x,y)=>x+y,0);return'Total Sum = '+s+'\nAverage = '+(Math.round(s/buf.length*100)/100).toFixed(2)}};
const ints=(r,n,lo,hi)=>Array.from({length:n},()=>lo+Math.floor(r()*(hi-lo+1)));
const R=rng(20261104);
const bigC=(()=>{const n=1000,q=1000,a=ints(R,n,-1e9,1e9);const qs=[];for(let k=0;k<q;k++){let l=1+Math.floor(R()*n),r=1+Math.floor(R()*n);if(l>r)[l,r]=[r,l];qs.push(l+' '+r)}return n+' '+q+'\n'+a.join(' ')+'\n'+qs.join('\n')})();
const bigF=(()=>{for(let extra=0;;extra++){const m=1000,c=97,v=ints(R,m,0,100000);v[m-1]+=extra;const out=refs.F(c+' '+m+'\n'+v.join(' '));const s=+/Sum = (\d+)/.exec(out)[1];if((s*1000)%c!==0||((s*1000)/c)%10!==5)return c+' '+m+'\n'+v.join(' ')}})();
const palLong=(()=>{const h='abcde'.repeat(100);return h+'x'+[...h].reverse().join('')})();
const nearPal=palLong.slice(0,500)+'q'+palLong.slice(501);
const PROBLEMS=[
{id:'A',title:'Maximum Gap in Array',level:'Beginner',desc:'Given an array of N integers, print the difference between the largest and the smallest value in it.',inp:'Line 1: N\nLine 2: N space-separated integers',out:'A single integer: largest − smallest.',con:'1 ≤ N ≤ 1000\n−10^6 ≤ value ≤ 10^6',
 samples:[['5\n3 9 1 7 4','8'],['3\n5 5 5','0']],
 hidden:['1\n7','6\n-5 -9 -1 -100 -3 -2','4\n1000000 -1000000 0 5','1000\n'+ints(R,1000,-1e6,1e6).join(' ')]},
{id:'B',title:'Palindrome Check',level:'Beginner',desc:'Given a lowercase word, print YES if it reads the same forwards and backwards, otherwise print NO.',inp:'A single line containing the word',out:'YES or NO',con:'1 ≤ length ≤ 1000\nOnly lowercase letters a–z',
 samples:[['level','YES'],['coding','NO']],hidden:['a','abccba','ab',palLong,nearPal]},
{id:'C',title:'Prefix Sum Queries',level:'Beginner',desc:'Given an array and Q queries (L, R), print the sum of the elements from index L to R (1-indexed, inclusive) for each query.',inp:'Line 1: N Q\nLine 2: N integers\nNext Q lines: L R',out:'Q lines, one sum per query',con:'1 ≤ N, Q ≤ 1000\n1 ≤ L ≤ R ≤ N\n−10^9 ≤ A[i] ≤ 10^9 (sums can exceed 32 bits)',
 samples:[['5 2\n1 2 3 4 5\n1 3\n2 5','6\n14'],['3 1\n4 4 4\n2 2','4']],
 hidden:['1 1\n-5\n1 1','4 3\n1000000000 1000000000 1000000000 1000000000\n1 4\n2 3\n4 4','6 4\n3 -2 7 0 -9 4\n1 6\n3 3\n2 5\n5 6',bigC]},
{id:'D',title:'Balanced Brackets',level:'Intermediate',desc:'Given a string made only of the characters ( ) { } [ ], print YES if every bracket is closed in the correct order, otherwise print NO.',inp:'A single line containing the bracket string',out:'YES or NO',con:'1 ≤ length ≤ 10^5',
 samples:[['{[()]}','YES'],['([)]','NO']],hidden:['()','(((','}{','{[()()]}[]','([{}])(','('.repeat(50000)+')'.repeat(50000),'('.repeat(49999)+')'.repeat(50001)]},
{id:'E',title:'Postfix Evaluation with Exponentiation',level:'Advanced',desc:'Evaluate a postfix expression whose operators are + - * and ^ (power: a b ^ means a to the power b). Every operand is a single digit 0–9.',inp:'One line: space-separated tokens',out:'Evaluated Result = <integer>',con:'Token count ≤ 99\nBase and exponent of ^ are never both 0\nEvery intermediate value fits in a signed 64-bit integer',
 samples:[['2 3 ^ 4 +','Evaluated Result = 12'],['2 3 4 * +','Evaluated Result = 14']],
 hidden:['9 0 ^','2 9 ^ 1 -','3 2 ^ 2 3 ^ *','5 3 - 2 *','9 9 ^ 9 9 ^ *','1 2 3 4 5 + + + +','0 5 ^ 7 +']},
{id:'F',title:'Average of Active Elements in a Circular Buffer',level:'Beginner',desc:'A fixed-capacity buffer of C slots receives M values in order. Once it is full, each new value overwrites the oldest one. After all insertions, print the total sum and the average (exactly 2 decimals) of the values still in the buffer. If M = 0 print Buffer Empty.',inp:'Line 1: C and M\nLine 2: the M inserted values in order (empty line when M = 0)',out:'Total Sum = <sum>\nAverage = <average with 2 decimals>\n— or —\nBuffer Empty',con:'1 ≤ C ≤ 100\n0 ≤ M ≤ 1000\n0 ≤ value ≤ 100000',
 samples:[['4 6\n10 20 30 40 50 55','Total Sum = 175\nAverage = 43.75'],['3 0\n','Buffer Empty']],
 hidden:['5 0\n','1 3\n7 8 9','3 3\n1 2 3','5 2\n100000 100000','6 9\n11 22 33 44 55 66 77 88 99',bigF]}];
module.exports={PROBLEMS,refs,CONTEST:{id:'cie1',title:'CIE 1 5C 5P 4th NOV 2026',duration_ms:6600000,max_subs:5,participants:134}};

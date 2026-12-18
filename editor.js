/* Code editor: textarea + syntax-highlight overlay (VS Code "Dark+" colours), line numbers, bracket-pair colours, indent guides,
   auto-indent and auto-closing brackets. No external libraries — works offline. */
(()=>{
const SETS={
 PYTHON:{kw:'def class import from as pass lambda None True False is not and or in global nonlocal with yield del assert async await',ctl:'if elif else for while return break continue try except finally raise',bi:'print len range int str float list dict set tuple map filter sum max min abs sorted enumerate zip input open bool reversed any all pow divmod isinstance chr ord type bytes'},
 JAVA:{kw:'public private protected class interface enum static void final abstract new import package throws throw extends implements int long double float boolean char byte short this super null true false var instanceof synchronized volatile',ctl:'if else for while do return break continue switch case default try catch finally',ty:''},
 C:{kw:'int long double float char short unsigned signed void struct typedef enum union static const extern sizeof NULL true false auto register volatile bool',ctl:'if else for while do return break continue switch case default goto',ty:'size_t FILE'},
 CPP:{kw:'int long double float char short unsigned signed void struct class typedef enum union static const extern sizeof nullptr true false auto bool using namespace template typename new delete public private protected virtual this operator constexpr inline',ctl:'if else for while do return break continue switch case default try catch throw goto',ty:'vector string map set pair deque queue stack priority_queue unordered_map unordered_set list array bitset size_t istream ostream cin cout cerr endl'}};
SETS.JAVASCRIPT={kw:'var let const function class new this super typeof instanceof null undefined true false async await import export from as of in delete void yield static extends',ctl:'if else for while do return break continue switch case default try catch finally throw',bi:'parseInt parseFloat Number String Array Object Math JSON BigInt Map Set Promise require',ty:'console'};
SETS.TYPESCRIPT={kw:SETS.JAVASCRIPT.kw+' interface type enum implements public private protected readonly abstract declare namespace',ctl:SETS.JAVASCRIPT.ctl,bi:SETS.JAVASCRIPT.bi,ty:'console number string boolean bigint any unknown never object'};
SETS.GO={kw:'package import func var const type struct interface map chan go defer range nil true false make new len cap append',ctl:'if else for switch case default return break continue goto select fallthrough',bi:'',ty:'int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 float32 float64 string bool byte rune error fmt bufio os'};
SETS.RUST={kw:'fn let mut const static struct enum impl trait use mod pub crate self Self super as in ref move where type true false unsafe async await dyn',ctl:'if else for while loop match return break continue',bi:'',ty:'i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str String Vec Option Result Some None Ok Err io'};
SETS.SQL={kw:'select from where group by order having limit offset join inner left right outer full cross on as and or not in is null like between exists distinct union all insert into values update set delete create table drop alter index primary key foreign references default case when then else end asc desc with',ctl:'',bi:'count sum avg min max coalesce round',ty:''};
SETS.MYSQL=SETS.POSTGRESQL=SETS.SQL;
const STR_C='"(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])*\'?';
function rxFor(l){if(l==='PYTHON')return RX.PYTHON;const sql=/SQL$/.test(l);
  const cm=sql?'(--[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))':'(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))';
  const pre=(l==='C'||l==='CPP')?'(^[ \\t]*#[^\\n]*)':'(\\b\\B)';
  let str=STR_C;if(l==='JAVASCRIPT'||l==='TYPESCRIPT'||l==='GO')str=STR_C+'|`[^`]*`?';else if(l==='RUST')str='"(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])\'';else if(sql)str="'(?:''|[^'])*'?|\"[^\"\\n]*\"?";
  return cm+'|'+pre+'|('+str+')|(\\d[\\w.]*)|([A-Za-z_]\\w*)|([()\\[\\]{}])|(\\n)|([ \\t]+)|([\\s\\S])'}
const RX={
 PYTHON:'(#[^\\n]*)|("""[\\s\\S]*?(?:"""|$)|\'\'\'[\\s\\S]*?(?:\'\'\'|$))|((?:[rRbBfFuU]{1,2})?"(?:\\\\.|[^"\\\\\\n])*"?|(?:[rRbBfFuU]{1,2})?\'(?:\\\\.|[^\'\\\\\\n])*\'?)|(\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?|\\.\\d+)|([A-Za-z_]\\w*)|([()\\[\\]{}])|(\\n)|([ \\t]+)|([\\s\\S])',
 C:'(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))|(^[ \\t]*#[^\\n]*)|("(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])*\'?)|(\\d[\\w.]*)|([A-Za-z_]\\w*)|([()\\[\\]{}])|(\\n)|([ \\t]+)|([\\s\\S])'};
const E=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function highlight(src,lang){
  const S=SETS[lang]||SETS.PYTHON,kw=new Set(S.kw.split(' ')),ctl=new Set(S.ctl.split(' ')),bi=new Set((S.bi||'').split(' ')),ty=new Set((S.ty||'').split(' '));
  const re=new RegExp(rxFor(lang),lang==='PYTHON'?'g':'gm'),ci=/SQL$/.test(lang);
  const lines=[];let cur='',start=true,stack=[],m,prev='';
  const put=(cls,t)=>{const parts=t.split('\n');parts.forEach((p,i)=>{if(i){lines.push(cur);cur='';start=true}if(p)cur+=cls?`<span class="${cls}">${E(p)}</span>`:E(p)});start=false};
  while((m=re.exec(src))){const t=m[0];
    if(m[1]!==undefined){put('tc',t);prev=''}
    else if(m[2]!==undefined){put(lang==='PYTHON'?'ts':'tp',t);prev=''}
    else if(m[3]!==undefined){put('ts',t);prev=''}
    else if(m[4]!==undefined){put('tn',t);prev=''}
    else if(m[5]!==undefined){let cls='';const nx=src.slice(re.lastIndex).match(/^[ \t]*\(/);
      const T=ci?t.toLowerCase():t;if(kw.has(T))cls='tk';else if(ctl.has(T))cls='tl';else if(bi.has(T)&&nx)cls='tb';else if(ty.has(T))cls='tt';
      else if(prev==='def'||(nx&&!/^[A-Z]/.test(t)))cls='tf';else if(/^[A-Z][A-Za-z0-9_]*$/.test(t)&&(lang==='JAVA'||lang==='CPP'||lang==='TYPESCRIPT'||lang==='RUST'||lang==='GO'||prev==='class'))cls='tt';else if(nx)cls='tf';else cls='tv';
      put(cls,t);prev=t}
    else if(m[6]!==undefined){let d;if('([{'.includes(t)){d=stack.length;stack.push(t)}else{stack.pop();d=stack.length}put('b'+(d%3),t)}
    else if(m[7]!==undefined){lines.push(cur);cur='';start=true}
    else if(m[8]!==undefined){cur+=E(t);start=false}
    else{put('',t);if(!/\s/.test(t))prev=''}
  }
  lines.push(cur);return lines.map(l=>`<div class="hln">${l||'&#8203;'}</div>`).join('')}
const PAIRS={'(':')','[':']','{':'}','"':'"',"'":"'"};
function create(host,o){
  host.innerHTML='<div class="ed2"><div class="gut2"><div class="gin"></div></div><div class="cw"><div class="hl" aria-hidden="true"></div><textarea class="ta" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Code editor"></textarea></div></div>';
  const ed=host.firstChild,ta=host.querySelector('.ta'),hl=host.querySelector('.hl'),gin=host.querySelector('.gin');
  let lang=o.lang||'PYTHON',fs=o.fontSize||14,cur=-1;
  const lh=()=>Math.round(fs*1.57);
  function style(){ed.style.setProperty('--fs',fs+'px');ed.style.setProperty('--lh',lh()+'px')}
  function curLine(){return ta.value.slice(0,ta.selectionStart).split('\n').length-1}
  function pos(){hl.style.transform=`translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`;gin.style.transform=`translateY(${-ta.scrollTop}px)`;const l=curLine();if(l!==cur){const old=gin.children[cur],nw=gin.children[l];old&&old.classList.remove('on');nw&&nw.classList.add('on');cur=l}}
  function paint(){const src=ta.value.replace(/\r\n?/g,'\n');hl.innerHTML=highlight(src,lang);const n=src.split('\n').length;let h='';for(let i=0;i<n;i++)h+='<div>'+(i+1)+'</div>';gin.innerHTML=h;cur=-1;pos()}
  function fire(){o.onChange&&o.onChange(ta.value)}
  function ins(text,s,e){ta.focus();ta.setSelectionRange(s,e);let ok=false;try{ok=document.execCommand('insertText',false,text)}catch(x){}if(!ok){ta.setRangeText(text,s,e,'end');ta.dispatchEvent(new Event('input',{bubbles:true}))}}
  ta.addEventListener('input',()=>{paint();fire()});
  ta.addEventListener('scroll',pos);['keyup','click','focus'].forEach(ev=>ta.addEventListener(ev,pos));
  ta.addEventListener('keydown',e=>{
    const v=ta.value,s=ta.selectionStart,en=ta.selectionEnd;
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Tab'){e.preventDefault();
      if(e.shiftKey||(s!==en&&v.slice(s,en).includes('\n'))){const ls=v.lastIndexOf('\n',s-1)+1,block=v.slice(ls,en),out=e.shiftKey?block.replace(/^( {1,4}|\t)/gm,''):block.replace(/^/gm,'    ');ins(out,ls,en);ta.setSelectionRange(ls,ls+out.length)}
      else ins('    ',s,en);return}
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();const ls=v.lastIndexOf('\n',s-1)+1,line=v.slice(ls,s),ind=(line.match(/^[ \t]*/)||[''])[0],b=v[s-1],a=v[en];
      const opens=lang==='PYTHON'?/:\s*$/.test(line):/[{(\[]\s*$/.test(line);
      if(b&&PAIRS[b]&&a===PAIRS[b]&&'([{'.includes(b)){ins('\n'+ind+'    '+'\n'+ind,s,en);const p=s+1+ind.length+4;ta.setSelectionRange(p,p)}
      else ins('\n'+ind+(opens?'    ':''),s,en);return}
    if(e.key==='Backspace'&&s===en&&s>0&&PAIRS[v[s-1]]&&v[s]===PAIRS[v[s-1]]){e.preventDefault();ins('',s-1,s+1);return}
    if(s===en&&v[s]===e.key&&')]}"\''.includes(e.key)){e.preventDefault();ta.setSelectionRange(s+1,s+1);return}
    if(PAIRS[e.key]){const q=e.key==='"'||e.key==="'";
      if(s!==en){e.preventDefault();const sel=v.slice(s,en);ins(e.key+sel+PAIRS[e.key],s,en);ta.setSelectionRange(s+1,s+1+sel.length);return}
      const nxt=v[s]||'\n',prv=v[s-1]||'';
      if(/[\s)\]}]/.test(nxt)&&!(q&&/\w/.test(prv))){e.preventDefault();ins(e.key+PAIRS[e.key],s,en);ta.setSelectionRange(s+1,s+1)}}
  });
  style();ta.value=o.value||'';paint();
  return{el:host,ta,getValue:()=>ta.value,setValue(v){ta.value=v;ta.scrollTop=0;ta.scrollLeft=0;paint()},setLang(l){lang=l;paint()},setFont(n){fs=Math.max(10,Math.min(22,n));style();paint()},getFont:()=>fs,focus:()=>ta.focus()}}
window.Editor={create,highlight};
})();

/* 10-question Technical Aptitude lockdown quiz shown before the coding arena. */
(()=>{
const S=window.CTX,esc=S.esc,$=id=>document.getElementById(id);
const QUIZ_MS=20*60*1000;
const QS=[
  {
    q:"An undirected weighted graph has V vertices and E edges. Kruskal's algorithm sorts the edges, then uses a disjoint-set structure to avoid adding edges that form cycles.\nWhat is its typical time complexity?",
    opts:["O(V^2)","O(E log E)","O(V+E)","O(E^2)"],
    ans:1
  },
  {
    q:"A node is inserted at the head of a singly linked list containing n nodes.\nWhat are the time and extra-space complexities, assuming node allocation succeeds?",
    opts:["O(n) time, O(1) extra space","O(1) time, O(1) extra space","O(1) time, O(n) extra space","O(n) time, O(n) extra space"],
    ans:1
  },
  {
    q:"A BFS implementation marks vertices as visited only when they are removed from the queue.\nWhat problem can this cause in a graph where multiple vertices point to the same unvisited neighbor?",
    opts:["It may enqueue that neighbor more than once.","It will always miss the source vertex.","It will sort the vertices by label.","It changes the traversal time to O(V^3) for every graph."],
    ans:0
  },
  {
    q:"Which statement about greedy algorithms is correct?",
    opts:[
      "They always solve every optimization problem optimally.",
      "They make locally best choices; optimality requires suitable properties such as the greedy-choice property.",
      "They must use memoization to avoid repeated subproblems.",
      "They always have O(log n) time complexity."
    ],
    ans:1
  },
  {
    q:"What are the time and space complexities of the standard Floyd-Warshall algorithm for all-pairs shortest paths on a graph with V vertices?",
    opts:["O(V^2) time, O(V) space","O(V^3) time, O(V^2) space","O(V+E) time, O(V+E) space","O(V log V) time, O(V^2) space"],
    ans:1
  },
  {
    q:"Why are B-trees useful for storing large ordered data sets?",
    opts:[
      "They keep all keys in a single linked list.",
      "Their multiway branching can keep tree height low, reducing the number of node accesses.",
      "They guarantee that each node has exactly two children.",
      "They store keys in heap order, so the minimum is always at the root."
    ],
    ans:1
  },
  {
    q:"What are the two key characteristics that often make a problem suitable for dynamic programming?",
    opts:[
      "Pointer manipulation and dynamic memory allocation",
      "Overlapping subproblems and optimal substructure",
      "A complete graph and nonnegative edge weights",
      "A balanced tree and sorted input"
    ],
    ans:1
  },
  {
    q:"For a chain of n matrices, standard dynamic programming considers every possible split for each subchain.\nWhat is the usual time complexity?",
    opts:["O(n)","O(n^2)","O(n^3)","O(2^n)"],
    ans:2
  },
  {
    q:"A program defines:",
    code:"struct Node {\n    int key;\n    struct Node *left;\n    struct Node *right;\n};\n\nstruct Node *n = malloc(sizeof(struct Node *));",
    prompt:"What is the main problem?",
    opts:[
      "It allocates space for a pointer, which may be too small for the whole node.",
      "It allocates enough space but initializes the pointers to non-NULL.",
      "malloc cannot allocate memory for a structure.",
      "The expression is valid only for a B-tree."
    ],
    ans:0
  },
  {
    q:"Assume an undirected graph has edges 0-1, 0-2, and 1-3. Its adjacency lists are visited in ascending vertex order.\nThe following recursive DFS starts at 0:",
    code:"void dfs(int v) {\n    visited[v] = 1;\n    printf(\"%d \", v);\n\n    for (int i = 0; i < degree[v]; i++) {\n        int u = adj[v][i];\n        if (!visited[u]) {\n            dfs(u);\n        }\n    }\n}",
    prompt:"What is printed?",
    opts:["0 1 3 2","0 2 1 3","1 0 2 3","0 1 2 3"],
    ans:0
  }
];

let curCid='',curAttempt='',idx=0,ans=[],endAt=0,mounted=null,qTimer=null;

const fmtMin=ms=>{
  const s=Math.floor(Math.max(0,ms)/1000);
  const m=Math.floor(s/60),r=s%60;
  return String(m).padStart(2,'0')+':'+String(r).padStart(2,'0');
};

function loadState(cid,attemptId){
  const d=S.getD(),k=cid+':'+attemptId;
  if(d['quizKey_'+cid]!==k){
    ans=new Array(QS.length).fill(null);
    idx=0;
    endAt=Date.now()+QUIZ_MS;
    S.setD('quizKey_'+cid,k);
    S.setD('quizAns_'+cid,ans);
    S.setD('quizIdx_'+cid,0);
    S.setD('quizEnd_'+cid,endAt);
  }else{
    ans=Array.isArray(d['quizAns_'+cid])&&d['quizAns_'+cid].length===QS.length?d['quizAns_'+cid]:new Array(QS.length).fill(null);
    idx=typeof d['quizIdx_'+cid]==='number'?Math.max(0,Math.min(QS.length-1,d['quizIdx_'+cid])):0;
    endAt=typeof d['quizEnd_'+cid]==='number'&&d['quizEnd_'+cid]>0?d['quizEnd_'+cid]:Date.now()+QUIZ_MS;
  }
}

function saveState(){
  S.setD('quizAns_'+curCid,ans);
  S.setD('quizIdx_'+curCid,idx);
}

function draw(){
  const host=$('qzHost');
  if(!host)return;
  const q=QS[idx],sel=ans[idx],pct=((idx+1)/QS.length)*100;
  const qHtml=esc(q.q).replace(/\n/g,'<br>');
  host.innerHTML=`
    <div class="qz-wrap">
      <div class="qz-lock">
        ${ico('warn',14)} ${ico('lock',13)}
        <span>Quiz lockdown active. Browser back, sidebar links, and the logo are disabled until you submit. Every attempt to leave is recorded.</span>
      </div>

      <div class="qz-hdr">
        <div class="qz-hdr-top">
          <b>Question ${idx+1} of ${QS.length}</b>
          <div class="qz-hdr-rt">
            <span class="qz-mon">${ico('shieldcheck',14)} Monitored</span>
            <span class="qz-tm">${ico('clock',14)} <span id="qztm">${fmtMin(endAt-Date.now())}</span></span>
          </div>
        </div>
        <div class="qz-prog"><i style="width:${pct}%"></i></div>
        <div class="qz-saved">${ico('checkcircle',13)} All answers saved to server</div>
      </div>

      <div class="qz-sec">
        <div class="qz-sec-l">
          <span class="qz-badge">Technical Aptitude</span>
          <span class="qz-subt">Programming concepts, DBMS, OS, networking fundamentals.</span>
        </div>
        <span class="qz-sec-r">Question ${idx+1} of ${QS.length} in this section</span>
      </div>

      <div class="qz-card">
        <div class="qz-meta">
          <span>1 point</span>
          <span class="qz-badge">Technical Aptitude</span>
        </div>
        <div class="qz-q">${qHtml}</div>
        ${q.code?`<pre class="qz-code">${esc(q.code)}</pre>`:''}
        ${q.prompt?`<div class="qz-prompt">${esc(q.prompt)}</div>`:''}
        <div class="qz-opts">
          ${q.opts.map((o,i)=>`
            <button type="button" class="qz-opt ${sel===i?'on':''}" onclick="Quiz.pick(${i})">
              <span class="qz-rad">${sel===i?ico('checkcircle',16):'<i class="qz-dot"></i>'}</span>
              <span>${esc(o)}</span>
            </button>
          `).join('')}
        </div>
        <div class="qz-foot">
          <button type="button" class="qz-prev" ${idx===0?'disabled':''} onclick="Quiz.prev()">${ico('chevleft',14)} Previous</button>
          ${idx<QS.length-1
            ?`<button type="button" class="qz-next" onclick="Quiz.next()">Next ${ico('chevright',14)}</button>`
            :`<button type="button" class="qz-submit" onclick="Quiz.submit(false)">${ico('checkcircle',15)} Submit Quiz</button>`
          }
        </div>
      </div>

      <div class="qz-nav">
        ${QS.map((_,i)=>{
          const cls=i===idx?'on':(ans[i]!==null?'ans':'');
          return`<button type="button" class="qz-nb ${cls}" onclick="Quiz.go(${i})">${i+1}</button>`;
        }).join('')}
      </div>
    </div>`;
}

function tickQuiz(){
  const el=$('qztm');
  const left=endAt-Date.now();
  if(el)el.textContent=fmtMin(left);
  if(left<=0){clearInterval(qTimer);qTimer=null;Quiz.submit(true)}
}

const Quiz=window.Quiz={
  isDone(cid,attemptId){
    if(!cid||!attemptId)return false;
    return S.getD()['quizDone_'+cid]===String(attemptId);
  },
  clearContest(cid){
    S.setD('quizDone_'+cid,null);
    S.setD('quizAns_'+cid,null);
    S.setD('quizIdx_'+cid,null);
    S.setD('quizEnd_'+cid,null);
    S.setD('quizKey_'+cid,null);
    S.setD('quizScore_'+cid,null);
    S.setD('codingEnd_'+cid,null);
  },
  mount(cid,attemptId){
    const root=$('arena');
    if(!root||root===mounted)return;
    mounted=root;
    curCid=cid;
    curAttempt=String(attemptId);
    loadState(cid,curAttempt);
    root.classList.add('qz-arena');
    root.innerHTML=`<div id="qzHost" class="qz-page"></div><div id="fso" class="fso" style="display:none"><div class="card" style="max-width:420px;text-align:center"><h2>Fullscreen required</h2><p class="mut" style="margin:12px 0 18px">This quiz is proctored. Return to fullscreen to continue — exits are recorded.</p><button class="btn" onclick="CT.fsBack()">Return to fullscreen</button></div></div>`;
    draw();
    clearInterval(qTimer);
    qTimer=setInterval(tickQuiz,1000);
  },
  forget(){
    if(mounted)mounted.classList.remove('qz-arena');
    mounted=null;
    clearInterval(qTimer);
    qTimer=null;
  },
  pick(i){ans[idx]=i;saveState();draw()},
  prev(){if(idx>0){idx--;saveState();draw()}},
  next(){if(idx<QS.length-1){idx++;saveState();draw()}},
  go(i){if(i>=0&&i<QS.length){idx=i;saveState();draw()}},
  submit(auto){
    const unanswered=ans.filter(x=>x===null).length;
    if(!auto&&unanswered>0&&!confirm(`Submit quiz? You have ${unanswered} unanswered question${unanswered===1?'':'s'}.`))return;
    let score=0;
    QS.forEach((q,i)=>{if(ans[i]===q.ans)score++});
    S.setD('quizDone_'+curCid,curAttempt);
    S.setD('quizScore_'+curCid,score);
    S.setD('codingEnd_'+curCid,0);
    clearInterval(qTimer);
    qTimer=null;
    mounted=null;
    try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}
    S.toast(`Quiz submitted (${score}/${QS.length})! Click "Enter Coding Arena" to begin coding.`);
    location.hash='contest/'+curCid;
    render();
  }
};
})();

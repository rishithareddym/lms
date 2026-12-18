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
const EXTRA10=[
  {
    q:"What property distinguishes an AVL tree from an ordinary binary search tree?",
    opts:[
      "Every node has exactly two children.",
      "Its left and right subtree heights differ by at most one at every node.",
      "Its keys are stored in a heap order.",
      "All leaves have the same depth."
    ],
    ans:1
  },
  {
    q:"Binary search is applied to a sorted array of n elements.\nHow many comparisons are needed in the worst case, asymptotically?",
    opts:["O(1)","O(log n)","O(n)","O(n log n)"],
    ans:1
  },
  {
    q:"The following C function inserts a node at the end of a circular singly linked list.\nThe list is represented by tail; an empty list has tail == NULL.",
    code:"struct Node {\n    int data;\n    struct Node *next;\n};\n\nstruct Node *append(struct Node *tail, int x) {\n    struct Node *n = malloc(sizeof *n);\n    if (n == NULL) return tail;\n\n    n->data = x;\n\n    if (tail == NULL) {\n        n->next = n;\n        return n;\n    }\n\n    n->next = tail->next;\n    tail->next = n;\n    return n;\n}",
    prompt:"Which statement is correct?",
    opts:[
      "For a nonempty list, the function inserts n at the head and returns the old tail.",
      "For a nonempty list, it inserts n after the old tail, making n the new tail.",
      "For an empty list, it creates a self-loop but loses the node.",
      "It is incorrect because malloc must allocate sizeof(struct Node *)."
    ],
    ans:1
  },
  {
    q:"What is the worst-case time complexity of QuickSort when the pivot is always chosen as the smallest or largest element?",
    opts:["O(n)","O(n log n)","O(n^2)","O(log n)"],
    ans:2
  },
  {
    q:"Which of the following is NOT one of the four necessary conditions for a deadlock to occur in an operating system?",
    opts:[
      "Mutual exclusion",
      "Hold and wait",
      "Preemption",
      "Circular wait"
    ],
    ans:2
  },
  {
    q:"In a relational database, a relation is in Boyce-Codd Normal Form (BCNF) if for every nontrivial functional dependency X -> Y:",
    opts:[
      "Y is a prime attribute.",
      "X is a superkey.",
      "X has no transitive dependencies.",
      "Y is a candidate key."
    ],
    ans:1
  },
  {
    q:"Which sequence of messages correctly represents the TCP three-way handshake used to establish a connection?",
    opts:[
      "SYN, ACK, FIN",
      "SYN, SYN-ACK, ACK",
      "ACK, SYN-ACK, SYN",
      "FIN, ACK, SYN"
    ],
    ans:1
  },
  {
    q:"In a hash table of size m storing n keys using separate chaining with uniform hashing, what is the expected time complexity of an unsuccessful search?",
    opts:["O(1 + n/m)","O(log n)","O(n)","O(m)"],
    ans:0
  },
  {
    q:"Which data structure is primarily used to evaluate a postfix expression and convert an infix expression to postfix?",
    opts:["Queue","Stack","Priority Queue","Trie"],
    ans:1
  },
  {
    q:"In virtual memory management, when does a page fault occur?",
    opts:[
      "When a referenced page is already in main memory",
      "When a referenced page is not currently loaded in physical RAM",
      "When the TLB cache hits on every instruction",
      "When a process finishes execution normally"
    ],
    ans:1
  }
];
const QS20=QS.concat(EXTRA10);

let curCid='',curAttempt='',curMode='contest',activeQs=QS,idx=0,ans=[],endAt=0,mounted=null,qTimer=null;

const fmtMin=ms=>{
  const s=Math.floor(Math.max(0,ms)/1000);
  const m=Math.floor(s/60),r=s%60;
  return String(m).padStart(2,'0')+':'+String(r).padStart(2,'0');
};

function loadState(cid,attemptId){
  const d=S.getD(),k=cid+':'+attemptId,len=activeQs.length;
  if(d['quizKey_'+cid]!==k||!Array.isArray(d['quizAns_'+cid])||d['quizAns_'+cid].length!==len){
    ans=new Array(len).fill(null);
    idx=0;
    endAt=Date.now()+QUIZ_MS;
    S.setD('quizKey_'+cid,k);
    S.setD('quizAns_'+cid,ans);
    S.setD('quizIdx_'+cid,0);
    S.setD('quizEnd_'+cid,endAt);
  }else{
    ans=d['quizAns_'+cid];
    idx=typeof d['quizIdx_'+cid]==='number'?Math.max(0,Math.min(len-1,d['quizIdx_'+cid])):0;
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
  const total=activeQs.length,q=activeQs[idx],sel=ans[idx],pct=((idx+1)/total)*100;
  const qHtml=esc(q.q).replace(/\n/g,'<br>');
  host.innerHTML=`
    <div class="qz-wrap">
      <div class="qz-lock">
        ${ico('warn',14)} ${ico('lock',13)}
        <span>Quiz lockdown active. Browser back, sidebar links, and the logo are disabled until you submit. Every attempt to leave is recorded.</span>
      </div>

      <div class="qz-hdr">
        <div class="qz-hdr-top">
          <b>Question ${idx+1} of ${total}</b>
          <div class="qz-hdr-rt">
            <span class="qz-mon">${ico('shieldcheck',14)} ${window.CT&&CT.isSeb()?'SEB Verified':'Monitored'}</span>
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
        <span class="qz-sec-r">Question ${idx+1} of ${total} in this section</span>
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
          ${idx<total-1
            ?`<button type="button" class="qz-next" onclick="Quiz.next()">Next ${ico('chevright',14)}</button>`
            :`<button type="button" class="qz-submit" onclick="Quiz.submit(false)">${ico('checkcircle',15)} Submit Quiz</button>`
          }
        </div>
      </div>

      <div class="qz-nav">
        ${activeQs.map((_,i)=>{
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
  mount(cid,attemptId,qCount=10,mode='contest'){
    const root=$('arena');
    if(!root||root===mounted)return;
    mounted=root;
    curCid=cid;
    curAttempt=String(attemptId||'standalone');
    curMode=mode;
    activeQs=qCount===20?QS20:QS;
    loadState(cid,curAttempt);
    root.classList.add('qz-arena');
    root.innerHTML=`<div id="qzHost" class="qz-page"></div><div id="fso" class="fso" style="display:none"><div class="card" style="max-width:420px;text-align:center"><h2>Fullscreen required</h2><p class="mut" style="margin:12px 0 18px">This quiz is proctored. Return to fullscreen to continue — exits are recorded.</p><button class="btn" onclick="CT.fsBack()">Return to fullscreen</button></div></div>`;
    draw();
    clearInterval(qTimer);
    qTimer=setInterval(tickQuiz,1000);
  },
  startStandalone(qid){
    if(window.SEB_REQ&&window.CT&&!CT.isSeb()){CT.sebModal('');return}
    if(!(window.CT&&CT.isSeb())){const d=document.documentElement,req=d.requestFullscreen||d.webkitRequestFullscreen;try{req&&Promise.resolve(req.call(d)).catch(()=>{})}catch(e){}}
    Quiz.forget();
    location.hash='quiz/'+qid;
  },
  forget(){
    if(mounted)mounted.classList.remove('qz-arena');
    mounted=null;
    clearInterval(qTimer);
    qTimer=null;
  },
  pick(i){ans[idx]=i;saveState();draw()},
  prev(){if(idx>0){idx--;saveState();draw()}},
  next(){if(idx<activeQs.length-1){idx++;saveState();draw()}},
  go(i){if(i>=0&&i<activeQs.length){idx=i;saveState();draw()}},
  submit(auto){
    const unanswered=ans.filter(x=>x===null).length;
    if(!auto&&unanswered>0&&!confirm(`Submit quiz? You have ${unanswered} unanswered question${unanswered===1?'':'s'}.`))return;
    let score=0;
    activeQs.forEach((q,i)=>{if(ans[i]===q.ans)score++});
    S.setD('quizDone_'+curCid,curAttempt);
    S.setD('quizScore_'+curCid,score);
    S.setD('quizTotal_'+curCid,activeQs.length);
    if(curMode==='contest')S.setD('codingEnd_'+curCid,0);
    clearInterval(qTimer);
    qTimer=null;
    mounted=null;
    const nextHash=curMode==='standalone'?'quizzes':'contest/'+curCid;
    const msg=curMode==='standalone'
      ?`Quiz submitted! Your score: ${score}/${activeQs.length} (${Math.round((score/activeQs.length)*100)}%)`
      :`Quiz submitted (${score}/${activeQs.length})! Click "Enter Coding Arena" to begin coding.`;
    location.hash=nextHash;
    try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}
    S.toast(msg);
    render();
  }
};
})();

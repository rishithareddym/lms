'use strict';
/* Starter code per language and input "shape" (same style as the real site: read the input, then "// Your code here"). */
const LANGS=['PYTHON','JAVASCRIPT','TYPESCRIPT','JAVA','C','CPP','GO','RUST','SQL','MYSQL','POSTGRESQL'];
const SHAPES={
 list:{ // n, then n integers
  PYTHON:'    n = int(data[0])\n    nums = list(map(int, data[1:1 + n]))\n',
  JAVASCRIPT:'const n = parseInt(data[0]);\nconst nums = data.slice(1, 1 + n).map(Number);\n',
  TYPESCRIPT:'const n: number = parseInt(data[0]);\nconst nums: number[] = data.slice(1, 1 + n).map(Number);\n',
  JAVA:'        int n = sc.nextInt();\n        int[] nums = new int[n];\n        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();\n',
  C:'    int n;\n    scanf("%d", &n);\n    int *nums = malloc((n > 0 ? n : 1) * sizeof(int));\n    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);\n',
  CPP:'    int n;\n    cin >> n;\n    vector<int> nums(n);\n    for (int i = 0; i < n; i++) cin >> nums[i];\n',
  GO:'\tvar n int\n\tfmt.Fscan(reader, &n)\n\tnums := make([]int, n)\n\tfor i := range nums {\n\t\tfmt.Fscan(reader, &nums[i])\n\t}\n\t_ = nums\n',
  RUST:'    let n: usize = it.next().unwrap().parse().unwrap();\n    let nums: Vec<i64> = (0..n).map(|_| it.next().unwrap().parse().unwrap()).collect();\n    let _ = &nums;\n'},
 queries:{ // q, then q integers
  PYTHON:'    q = int(data[0])\n    queries = list(map(int, data[1:1 + q]))\n',
  JAVASCRIPT:'const q = parseInt(data[0]);\nconst queries = data.slice(1, 1 + q).map(Number);\n',
  TYPESCRIPT:'const q: number = parseInt(data[0]);\nconst queries: number[] = data.slice(1, 1 + q).map(Number);\n',
  JAVA:'        int q = sc.nextInt();\n        int[] queries = new int[q];\n        for (int i = 0; i < q; i++) queries[i] = sc.nextInt();\n',
  C:'    int q;\n    scanf("%d", &q);\n    int *queries = malloc((q > 0 ? q : 1) * sizeof(int));\n    for (int i = 0; i < q; i++) scanf("%d", &queries[i]);\n',
  CPP:'    int q;\n    cin >> q;\n    vector<int> queries(q);\n    for (int i = 0; i < q; i++) cin >> queries[i];\n',
  GO:'\tvar q int\n\tfmt.Fscan(reader, &q)\n\tqueries := make([]int, q)\n\tfor i := range queries {\n\t\tfmt.Fscan(reader, &queries[i])\n\t}\n\t_ = queries\n',
  RUST:'    let q: usize = it.next().unwrap().parse().unwrap();\n    let queries: Vec<usize> = (0..q).map(|_| it.next().unwrap().parse().unwrap()).collect();\n    let _ = &queries;\n'},
 rows3:{ // n, then n lines: pid arrival burst
  PYTHON:'    n = int(data[0])\n    pid, arrival, burst = [], [], []\n    for i in range(n):\n        pid.append(data[1 + 3 * i])\n        arrival.append(int(data[2 + 3 * i]))\n        burst.append(int(data[3 + 3 * i]))\n',
  JAVASCRIPT:'const n = parseInt(data[0]);\nconst pid = [], arrival = [], burst = [];\nfor (let i = 0; i < n; i++) {\n    pid.push(data[1 + 3 * i]);\n    arrival.push(Number(data[2 + 3 * i]));\n    burst.push(Number(data[3 + 3 * i]));\n}\n',
  TYPESCRIPT:'const n: number = parseInt(data[0]);\nconst pid: string[] = [], arrival: number[] = [], burst: number[] = [];\nfor (let i = 0; i < n; i++) {\n    pid.push(data[1 + 3 * i]);\n    arrival.push(Number(data[2 + 3 * i]));\n    burst.push(Number(data[3 + 3 * i]));\n}\n',
  JAVA:'        int n = sc.nextInt();\n        String[] pid = new String[n];\n        int[] arrival = new int[n];\n        int[] burst = new int[n];\n        for (int i = 0; i < n; i++) {\n            pid[i] = sc.next();\n            arrival[i] = sc.nextInt();\n            burst[i] = sc.nextInt();\n        }\n',
  C:'    int n;\n    scanf("%d", &n);\n    char (*pid)[64] = malloc((n > 0 ? n : 1) * 64);\n    int *arrival = malloc((n > 0 ? n : 1) * sizeof(int));\n    int *burst = malloc((n > 0 ? n : 1) * sizeof(int));\n    for (int i = 0; i < n; i++) scanf("%63s %d %d", pid[i], &arrival[i], &burst[i]);\n',
  CPP:'    int n;\n    cin >> n;\n    vector<string> pid(n);\n    vector<int> arrival(n), burst(n);\n    for (int i = 0; i < n; i++) cin >> pid[i] >> arrival[i] >> burst[i];\n',
  GO:'\tvar n int\n\tfmt.Fscan(reader, &n)\n\tpid := make([]string, n)\n\tarrival := make([]int, n)\n\tburst := make([]int, n)\n\tfor i := 0; i < n; i++ {\n\t\tfmt.Fscan(reader, &pid[i], &arrival[i], &burst[i])\n\t}\n\t_, _, _ = pid, arrival, burst\n',
  RUST:'    let n: usize = it.next().unwrap().parse().unwrap();\n    let mut pid: Vec<String> = Vec::new();\n    let mut arrival: Vec<i64> = Vec::new();\n    let mut burst: Vec<i64> = Vec::new();\n    for _ in 0..n {\n        pid.push(it.next().unwrap().to_string());\n        arrival.push(it.next().unwrap().parse().unwrap());\n        burst.push(it.next().unwrap().parse().unwrap());\n    }\n    let _ = (&pid, &arrival, &burst);\n'},
 dll:{ // n head tail ; n lines value prev next ; lo hi
  PYTHON:'    n, head, tail = int(data[0]), int(data[1]), int(data[2])\n    value, prev, nxt = [], [], []\n    for i in range(n):\n        value.append(int(data[3 + 3 * i]))\n        prev.append(int(data[4 + 3 * i]))\n        nxt.append(int(data[5 + 3 * i]))\n    lo, hi = int(data[3 + 3 * n]), int(data[4 + 3 * n])\n',
  JAVASCRIPT:'const n = parseInt(data[0]), head = parseInt(data[1]), tail = parseInt(data[2]);\nconst value = [], prev = [], next = [];\nfor (let i = 0; i < n; i++) {\n    value.push(BigInt(data[3 + 3 * i]));\n    prev.push(parseInt(data[4 + 3 * i]));\n    next.push(parseInt(data[5 + 3 * i]));\n}\nconst lo = BigInt(data[3 + 3 * n]), hi = BigInt(data[4 + 3 * n]);\n',
  TYPESCRIPT:'const n: number = parseInt(data[0]), head: number = parseInt(data[1]), tail: number = parseInt(data[2]);\nconst value: bigint[] = [], prev: number[] = [], next: number[] = [];\nfor (let i = 0; i < n; i++) {\n    value.push(BigInt(data[3 + 3 * i]));\n    prev.push(parseInt(data[4 + 3 * i]));\n    next.push(parseInt(data[5 + 3 * i]));\n}\nconst lo: bigint = BigInt(data[3 + 3 * n]), hi: bigint = BigInt(data[4 + 3 * n]);\n',
  JAVA:'        int n = sc.nextInt(), head = sc.nextInt(), tail = sc.nextInt();\n        long[] value = new long[n];\n        int[] prev = new int[n], next = new int[n];\n        for (int i = 0; i < n; i++) {\n            value[i] = sc.nextLong();\n            prev[i] = sc.nextInt();\n            next[i] = sc.nextInt();\n        }\n        long lo = sc.nextLong(), hi = sc.nextLong();\n',
  C:'    int n, head, tail;\n    scanf("%d %d %d", &n, &head, &tail);\n    long long *value = malloc((n > 0 ? n : 1) * sizeof(long long));\n    int *prev = malloc((n > 0 ? n : 1) * sizeof(int));\n    int *next = malloc((n > 0 ? n : 1) * sizeof(int));\n    for (int i = 0; i < n; i++) scanf("%lld %d %d", &value[i], &prev[i], &next[i]);\n    long long lo, hi;\n    scanf("%lld %lld", &lo, &hi);\n',
  CPP:'    int n, head, tail;\n    cin >> n >> head >> tail;\n    vector<long long> value(n);\n    vector<int> prev(n), next(n);\n    for (int i = 0; i < n; i++) cin >> value[i] >> prev[i] >> next[i];\n    long long lo, hi;\n    cin >> lo >> hi;\n',
  GO:'\tvar n, head, tail int\n\tfmt.Fscan(reader, &n, &head, &tail)\n\tvalue := make([]int64, n)\n\tprev := make([]int, n)\n\tnext := make([]int, n)\n\tfor i := 0; i < n; i++ {\n\t\tfmt.Fscan(reader, &value[i], &prev[i], &next[i])\n\t}\n\tvar lo, hi int64\n\tfmt.Fscan(reader, &lo, &hi)\n\t_, _, _, _, _ = head, tail, value, prev, next\n\t_, _ = lo, hi\n',
  RUST:'    let n: usize = it.next().unwrap().parse().unwrap();\n    let head: i64 = it.next().unwrap().parse().unwrap();\n    let tail: i64 = it.next().unwrap().parse().unwrap();\n    let mut value: Vec<i64> = Vec::new();\n    let mut prev: Vec<i64> = Vec::new();\n    let mut next: Vec<i64> = Vec::new();\n    for _ in 0..n {\n        value.push(it.next().unwrap().parse().unwrap());\n        prev.push(it.next().unwrap().parse().unwrap());\n        next.push(it.next().unwrap().parse().unwrap());\n    }\n    let lo: i64 = it.next().unwrap().parse().unwrap();\n    let hi: i64 = it.next().unwrap().parse().unwrap();\n    let _ = (head, tail, &value, &prev, &next, lo, hi);\n'}};
const WRAP={
 PYTHON:b=>'import sys\n\ndef main():\n    data = sys.stdin.read().split()\n'+b+'\n    # Your code here\n\n\nif __name__ == "__main__":\n    main()\n',
 JAVASCRIPT:b=>'const data = require("fs").readFileSync(0, "utf8").split(/\\s+/).filter(Boolean);\n'+b+'\n// Your code here\n',
 TYPESCRIPT:b=>'const data: string[] = require("fs").readFileSync(0, "utf8").split(/\\s+/).filter(Boolean);\n'+b+'\n// Your code here\n',
 JAVA:b=>'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n'+b+'\n        // Your code here\n    }\n}\n',
 C:b=>'#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n'+b+'\n    // Your code here\n\n    return 0;\n}\n',
 CPP:b=>'#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n'+b+'\n    // Your code here\n    return 0;\n}\n',
 GO:b=>'package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n)\n\nfunc main() {\n\treader := bufio.NewReader(os.Stdin)\n\twriter := bufio.NewWriter(os.Stdout)\n\tdefer writer.Flush()\n\n'+b+'\n\t// Your code here\n\t_ = writer\n}\n',
 RUST:b=>'use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let mut it = input.split_ascii_whitespace();\n'+b+'\n    // Your code here\n}\n'};
const SQLS='-- Write your SELECT query here\n';
function forShape(shape){const out={};for(const l of LANGS){if(l==='SQL'||l==='MYSQL'||l==='POSTGRESQL'){out[l]=SQLS;continue}const b=(SHAPES[shape]||SHAPES.list)[l];out[l]=WRAP[l](b)}return out}
/* generic (older problems): just a skeleton with a TODO */
function generic(){const o=forShape('list');for(const l of ['PYTHON','JAVASCRIPT','TYPESCRIPT','JAVA','C','CPP','GO','RUST'])o[l]=o[l];return o}
module.exports={forShape,generic,LANGS,SHAPES};

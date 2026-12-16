# Contests
Each folder here is one contest:  `contests/<id>/contest.json` + `contests/<id>/problems/*.json`.
Restart the server after any change (it reloads the contest automatically).

contest.json: {"id":"cie2","title":"CIE 2 5th DEC 2026","durationMinutes":110,"maxSubmissions":5,"participants":263,
               "date":"05 Dec 2026","startTime":"10:00 am","description":"...","subtitle":"Competitive · Competitive Coding"}

Problem file (A.json … F.json): id (one capital letter), title, level (Beginner/Intermediate/Advanced), points, timeLimitMs, memoryMb,
summary, blocks[] (ordered: {"k":"h","text"}, {"k":"md","text"}, {"k":"viz","title","text"}, {"k":"table","title","head","rows","marks","caption"}),
inputFormat, outputFormat, constraints, starterShape (list | queries | rows3 | dll — or give "starters":{PYTHON:"...",JAVA:"..."}),
examples[{input,output,explanation}], hidden[{input,output}]  (hidden tests are never sent to students).
If a test has no "output", add "reference":{"language":"PYTHON","code":"..."} and the server computes it when it starts.
Move a file out of problems/ (e.g. into spare/) to remove that question from the contest.

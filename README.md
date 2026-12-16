# BMSCE LMS — Integrated Website + Backend + Database + Judge

Sign-in / sign-up, dashboard, courses, quizzes, contests (**CIE 3 A–K & L–V 19 Dec 2026**, **CIE 2 A–K 05 Dec 2026**, **CIE 1 04 Nov 2026**), a proctored coding arena with a VS Code Dark+ syntax-highlighted editor, sample/custom/hidden test execution, real code judge, leaderboard, and submission history. Data is stored in SQLite (`server/data/lms.db`).

## How to Run Locally (Windows)

1. Install **Node.js 22.13 or newer** (LTS from https://nodejs.org).
2. Open a terminal inside the `bmsce-lms/server` folder (or double-click `start.bat` in `bmsce-lms`).
3. Run:
   ```cmd
   node --no-warnings server.js
   ```
   You should see: `BMSCE LMS running → http://localhost:3000`
4. Open **http://localhost:3000** in Chrome or Edge.
5. Sign in with demo credentials `rishitha@bmsce.ac.in` / `Student@123` — or click **Sign up** to create a new account.

Mac / Linux:
```sh
cd server && node --no-warnings server.js
```

## Contests Included
- **CIE 3 A to K Section December 2026** (`cie3-ak`) — 19 Dec 2026, 09:00 am · 4 problems (A–D)
- **CIE 3 L to V Section December 2026** (`cie3-lv`) — 19 Dec 2026, 02:00 pm · 4 problems (A–D, including *Prices in a Range*, *Biggest Friend Group*, *Delivery Routes*)
- **CIE 2 A to K Section December 2026** (`cie2`) — 05 Dec 2026, 09:00 am · 4 problems (A–D)
- **CIE 1 5C 5P 4th NOV 2026** (`cie1`) — 04 Nov 2026, 12:10 pm · 6 problems (A–F)
- **CIE 1 Dummy** (`dummy`) — Archived

## Deploying
- **Docker / VPS (with automatic HTTPS via Caddy)**:
  ```sh
  DOMAIN=lms.example.com docker compose up -d --build
  ```
- **Render.com**: Push this `bmsce-lms` folder to a Git repo and deploy using `render.yaml` (Docker runtime + persistent `/data` disk).

## Automated Tests
```sh
cd server
npm test
```

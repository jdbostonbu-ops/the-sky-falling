# CLI Session Log -- Week 5 Day 4 / Sky-is-Falling Backend

## Session 1 — Create the backend

**Goal (one sentence):**
Create a server/ folder with Express + SQLite backend exposing POST and GET endpoints for scores.

**Codex Prompt:**
You only created the root .gitignore. You did not create any files inside server/. Please create the five files in server/ as specified in my original prompt:

1. server/package.json
2. server/tsconfig.json
3. server/db.ts
4. server/index.ts
5. server/.gitignore

Show me the diff for each file and apply them. Do not run npm install.


**Session 1 — Codex error (encountered after npm install):**

After running npm install in server/, 8 of 9 TS errors resolved. The 1 remaining was in tsconfig.json on the moduleResolution field.

I hypothesized that "node" (TypeScript 4.x convention) needed to be "nodenext" (TypeScript 5.x convention). Codex confirmed and added that the `module` field also had to change from "ESNext" to "NodeNext" — they have to match for Node ESM projects.

Final values:
- "module": "NodeNext"
- "moduleResolution": "NodeNext"

Verification: `npx tsc --noEmit` passes with no errors.

What I learned: TypeScript's module / moduleResolution pairing isn't free — certain values must match. The package.json `"type": "module"` + .js extensions in imports = needs NodeNext, not ESNext.


**Goal (one sentence):**
Create a server/ folder with Express + SQLite backend exposing POST /api/scores and GET /api/scores/top.

**Prompt strategy:**
First prompt was too open-ended — Codex created only the root .gitignore and skipped all server files. Restarted with a fresh session and a tighter prompt that included exact package.json and tsconfig.json contents plus precise behavioral specs for db.ts and index.ts.

**What came back:**
Five files in server/ — package.json, tsconfig.json, db.ts, index.ts, .gitignore. Codex went slightly beyond the spec by extracting database operations into named helper functions (listTopScores, saveScore) in db.ts rather than putting raw SQL in index.ts. Clean improvement.

**Decision:** Keep, with one fix
After npm install, 8 of 9 TS errors resolved. The remaining error was in tsconfig.json: "moduleResolution": "node" needed to be "NodeNext" AND "module": "ESNext" needed to be "NodeNext" — both have to match for Node ESM. Asked Codex to confirm, it explained the matching rule.

**Result:**
- Server boots on port 3001
- GET /api/scores/top returns [] when empty
- POST /api/scores accepts JSON, validates, inserts, returns inserted row
- Verified with curl from a second terminal

**One thing I'd do differently next session:**
Provide exact file contents for boilerplate files (package.json, tsconfig.json) in the first prompt rather than letting Codex invent versions. Saved time and avoided the partial-output problem.

## Session 2 — Vite proxy

**Goal:**
Add a Vite dev server proxy that forwards /api/* requests to localhost:3001.

**What happened:**
First attempt: Codex's diff preview rendered incorrectly (dropped the "/api" key from the proxy block). The actual edit it proposed was correct in the "Edited" output, but the conversation got interrupted before the file was written.

Switched to manual edit since the change was 8 well-defined lines and Codex was being unstable on this task. Edited vite.config.ts directly, restarted Vite, and verified the proxy works by visiting localhost:5173/api/scores/top — got back the row I'd POSTed in Session 1.

**Decision:** Reject Codex's attempt, edit manually.

**What I learned:**
Session discipline includes choosing the right tool. A trivial config edit with one defined output doesn't need Codex — direct editing is faster, more reliable, and easier to verify. Codex shines on larger, multi-line, file-aware changes. For one-config-block additions, just type it.

**One thing I'd do differently:**
Skip Codex from the start on changes this small. Reach for it when there's real logic or multiple files involved.

## Session 2 — Vite proxy

**Goal:**
Add a Vite dev server proxy that forwards /api/* requests to localhost:3001 so the frontend can use relative URLs.

**What happened:**
First Codex attempt had a rendering glitch — the diff preview dropped the "/api" key and the conversation got interrupted before any edit was written. Retried after the interruption. Codex re-located the file (it had to search since I'd cd'd into server/), generated a clean 8-line diff, and applied it on confirmation.

**Decision:** Keep — diff matched the spec exactly on the second attempt.

**Result:**
After restarting Vite, http://localhost:5173/api/scores/top returned the row I POSTed in Session 1, confirming the proxy forwards from Vite (5173) to the backend (3001).

**One thing I'd do differently:**
For tiny well-defined config edits, just edit the file directly instead of using Codex. Codex re-locating the file, generating a preview, asking for confirmation, etc. took longer than typing 8 lines myself. Reserve Codex for changes that genuinely benefit from file-aware editing — multi-file changes, logic that needs context, or anywhere I'd save time on context-sharing.

# Development plans

[Player catches shape]
 ↓
[Frontend: setScore(s + 1)] ← what you just did
 ↓
[Player clicks Save Score, types name]
 ↓
[Browser: fetch("/api/scores", { method: "POST", body: JSON.stringify({name, score}) })]
 ↓
[Vite proxy forwards to localhost:3001]
 ↓
[Backend: validate input, INSERT INTO scores]
 ↓
[SQLite: scores.db on disk]
 ↓
[Backend: return inserted row as JSON]
 ↓
[Frontend: clear score, show "Saved!"]

[Later — Leaderboard renders]
 ↓
[Browser: fetch("/api/scores/top")]
 ↓
[Vite proxy → backend → SQLite SELECT → JSON response]
 ↓
[Frontend: display top 10 scores in a list]



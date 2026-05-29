<div align="center">
<img src="https://img.shields.io/badge/🦕%20THE%20SKY%20IS%20FALLING-Catch%20the%20Shapes!-9B5DE5?style=for-the-badge&labelColor=0A0E1A&color=9B5DE5" alt="The Sky is Falling" width="650" />

<br />
<br />

**A relaxed 3D web game where you protect tiny dinosaurs from falling shapes.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Three.js](https://img.shields.io/badge/Three.js-r169-000000?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Express](https://img.shields.io/badge/Express-4.21-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://sqlite.org)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)

</div>

---

# 🦕 The Sky is Falling

<a href="https://github.com/jdbostonbu-ops">
 <img src="https://img.shields.io/badge/Author-Jacqueline%20Delgado-9B5DE5?style=for-the-badge&logo=github&logoColor=white" alt="Author: Jacqueline Delgado" />
</a>
&nbsp;
<a href="https://github.com/jdbostonbu-ops/the-sky-is-falling">
 <img src="https://img.shields.io/badge/Project-the--sky--is--falling-2ECCB6?style=for-the-badge&logo=github&logoColor=white" alt="Project Repository" />
</a>

A 3D web game built with **React + TypeScript + Three.js** (`@react-three/fiber`), with a full-stack **Express + SQLite** backend powering a persistent leaderboard.

Protect little dinosaur characters from falling shapes — drag a dino to move it, and line up its basket to catch shapes. No game over; it's a relaxed catch game.

## ✨ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 · TypeScript 5.6 · Three.js (`@react-three/fiber`, `@react-three/drei`) |
| **Build Tool** | Vite 5.4 (with dev server proxy to backend) |
| **Backend** | Node.js · Express · TypeScript |
| **Database** | SQLite (via `better-sqlite3`) |
| **Audio** | Web Audio API (no audio files, fully synthesized) |

## 🚀 Setup

You need [Node.js](https://nodejs.org) (version 18 or newer).

### 1. Install frontend dependencies

```bash
npm install
```

### 2. Install backend dependencies

```bash
cd server
npm install
cd ..
```

### 3. Run both servers (in two separate terminals)

**Terminal 1 — Backend** (port 3001):
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend** (port 5173):
```bash
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Production build

```bash
npm run build # output goes to dist/
npm run preview # preview the build locally
```

## 🎮 How to Play

- **Drag a dinosaur** to reposition it (dodge a shape, or line its basket up).
- **Click the floor** to drop a shape there; the dinosaurs turn to look at you.
- A dino catches a shape that lands in its **basket** ("got it!"); a shape that hits its **body** gives an "ouch!". Either way the dino recovers.
- **Make it rain** spawns many shapes; **Add a character** adds a dino; **Clear shapes** empties the sky; **Mute** toggles all sound.
- **Save Score** writes your current score to the leaderboard (persists in SQLite).
- **Drag empty space** to orbit the camera.

## 📁 Project Structure

```
the-sky-is-falling/
├── src/ # Frontend (React + TypeScript)
│ ├── main.tsx # React entry point
│ ├── App.tsx # Top-level component: state, game loop, collisions
│ ├── index.css # Global CSS reset
│ ├── components/
│ │ ├── World.tsx # Grid floor, starfield, lighting
│ │ ├── Dinosaur.tsx # One dinosaur (built from primitive geometry) + basket
│ │ ├── FallingShape.tsx # One falling cube / icosahedron / torus
│ │ ├── SpeechBubble.tsx # Floating "move me!" / "ouch!" / "safe!" / "got it!" bubble
│ │ ├── Controls.tsx # The five UI buttons (incl. Save Score)
│ │ └── Leaderboard.tsx # Top-10 leaderboard with loading/data/error states
│ └── lib/
│ ├── types.ts # All shared TypeScript type definitions
│ ├── palette.ts # The 6-color palette + color-choice explanation
│ ├── audio.ts # Web Audio API sound factory (closure-based)
│ └── gameLogic.ts # Shape/character factories + physics helpers
├── server/ # Backend (Node.js + Express + SQLite)
│ ├── index.ts # Express app with POST and GET /api/scores endpoints
│ ├── db.ts # SQLite connection + schema setup
│ ├── package.json
│ ├── tsconfig.json
│ └── scores.db # SQLite database file (gitignored)
├── vite.config.ts # Vite config with /api/* proxy to backend
├── tsconfig.json
└── package.json
```

## 🪝 React Hooks Used

- **`useState`** — data React must re-render for: the character list, the shape list, the muted flag, the current score, the saving flag, and the leaderboard refresh key.
- **`useRef`** — data that changes every frame or must persist without a re-render: the audio controller, the two factories, the dragged-character id, and mirrors of state for the game loop to read.
- **`useEffect`** — seeds the world on mount; starts the game loop and cancels it on unmount (cleanup); keeps audio mute in sync; adds and removes the global pointer-up listener; fetches the leaderboard on mount and refreshes when scores change.
- **`useCallback`** — stabilises the button and interaction handlers so they are not rebuilt on every render.

## 🔁 The Full-Stack Round-Trip

When a player clicks **Save Score**, the data flows through every layer of the stack:

```
[Player clicks Save Score]
 ↓
[Frontend validates name & score]
 ↓
[fetch POST /api/scores with JSON body]
 ↓
[Vite dev server proxy forwards /api/* to localhost:3001]
 ↓
[Express receives request, validates input]
 ↓
[SQLite INSERT INTO scores (player_name, score) VALUES (?, ?)]
 ↓
[Backend returns inserted row as JSON]
 ↓
[Frontend resets score & bumps leaderboard refresh key]
 ↓
[Leaderboard component's useEffect re-runs, fetches GET /api/scores/top]
 ↓
[Backend SELECTs top 10, returns JSON]
 ↓
[Leaderboard re-renders with the new entry]
```

## 🎨 Design Decisions

### Why TypeScript over plain JavaScript?

- **Type-safe props** at every component boundary (see `ControlsProps` in `Controls.tsx`)
- **Shared types** across files via `lib/types.ts` keep `Character`, `Shape`, and `Reaction` consistent everywhere
- **Typed refs** like `useRef<Group>(null)` and `useRef<MeshStandardMaterial>(null)` prevent misuse of three.js objects
- **Typed API responses** in the Leaderboard component (`Score[]`) catch shape mismatches before runtime

### Why SQLite over a JSON file or no persistence?

- **Persistence across sessions** — scores survive restarts
- **Concurrency safety** — two simultaneous saves won't corrupt the database
- **Parameterized queries** prevent SQL injection (using `?` placeholders)
- **Single-file simplicity** — no separate database server needed for a class project

### Why Vite's dev server proxy?

- Lets the frontend use clean relative URLs like `fetch("/api/scores")`
- No CORS preflight overhead on every request during development
- Same code works in production when frontend and backend share a domain

## 📐 Code Style

- `let` / `const` only — no `var`.
- No JavaScript classes — closure-based factory functions instead (`createAudio`, `createShapeFactory`, `createCharacterFactory`).
- Fully typed — no `any`; real `type`/`interface` definitions in `types.ts`.
- No `!important` in CSS.
- All side effects in `useEffect` have proper cleanup functions (no memory leaks from lingering timers or event listeners).

## 🦕 A Note on the Dinosaur Art Style

The dinosaurs are built from basic 3D geometry (spheres, cones, cylinders, boxes). They are intentionally geometric and cute — not soft, sculpted, movie-style characters, which would require modelled 3D art assets.

---

<div align="center">

### ⭐ Star this project if you found it helpful!

<a href="https://github.com/jdbostonbu-ops/the-sky-is-falling">
 <img src="https://img.shields.io/badge/⭐%20Star%20on%20GitHub-Show%20Your%20Support-FFD166?style=for-the-badge&logo=github&logoColor=black" alt="Star on GitHub" />
</a>

<br />
<br />

**Built with ❤️ by [Jacqueline Delgado](https://github.com/jdbostonbu-ops)**

</div>

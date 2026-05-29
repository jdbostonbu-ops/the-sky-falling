# The Sky is Falling

A 3D web game built with **React + TypeScript + Three.js** (`@react-three/fiber`).
Protect little dinosaur characters from falling shapes — drag a dino to move it,
and line up its basket to catch shapes. No game over; it's a relaxed catch game.

## Setup

You need [Node.js](https://nodejs.org) (version 18 or newer).

```bash
npm install     # install dependencies
npm run dev     # start the dev server — open the printed localhost URL
```

To make a production build:

```bash
npm run build   # output goes to dist/
npm run preview # preview that build locally
```

## How to play

- **Drag a dinosaur** to reposition it (dodge a shape, or line its basket up).
- **Click the floor** to drop a shape there; the dinosaurs turn to look at you.
- A dino catches a shape that lands in its **basket** ("got it!"); a shape that
  hits its **body** gives an "ouch!". Either way the dino recovers.
- **Make it rain** spawns many shapes; **Add a character** adds a dino;
  **Clear shapes** empties the sky; **Mute** toggles all sound.
- **Drag empty space** to orbit the camera.

## Project structure

```
src/
  main.tsx              React entry point
  App.tsx               Top-level component: state, game loop, collisions
  index.css             Global CSS reset
  components/
    World.tsx           Grid floor, starfield, lighting
    Dinosaur.tsx        One dinosaur (built from primitive geometry) + basket
    FallingShape.tsx    One falling cube / icosahedron / torus
    SpeechBubble.tsx    Floating "move me!" / "ouch!" / "safe!" / "got it!" bubble
    Controls.tsx        The four UI buttons
  lib/
    types.ts            All shared TypeScript type definitions
    palette.ts          The 6-color palette + colour-choice explanation
    audio.ts            Web Audio API sound factory (closure-based)
    gameLogic.ts        Shape/character factories + physics helpers
```

## How the hooks are used

- **useState** — data React must re-render for: the character list, the shape
  list, and the muted flag.
- **useRef** — data that changes every frame or must persist without a
  re-render: the audio controller, the two factories, the dragged-character id,
  and mirrors of state for the game loop to read.
- **useEffect** — seeds the world on mount; starts the `requestAnimationFrame`
  game loop and cancels it on unmount (cleanup); keeps audio mute in sync.
- **useCallback** — stabilises the button and interaction handlers so they are
  not rebuilt on every render.

## Code style

- `let` / `const` only — no `var`.
- No JavaScript classes — closure-based factory functions instead
  (`createAudio`, `createShapeFactory`, `createCharacterFactory`).
- Fully typed — no `any`; real `type`/`interface` definitions in `types.ts`.
- No `!important` in CSS.

## A note on the dinosaur art style

The dinosaurs are built from basic 3D geometry (spheres, cones, cylinders,
boxes). They are intentionally geometric and cute — not soft, sculpted,
movie-style characters, which would require modelled 3D art assets.

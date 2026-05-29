// gameLogic.ts
// ============================================================
// GAME LOGIC — factory functions and pure helpers.
//
// Everything here is closure-based or a plain function. No
// classes anywhere. `createShapeFactory` and `createCharacterFactory`
// are factories: they hold a private id counter in their closure
// and return a `make()` function.
// ============================================================

import type { Character, Shape, ShapeKind, Outfit, Vec3 } from "./types";
import { randomColor } from "./palette";

// ---- Physics / world constants ------------------------------
export const GRAVITY = 0.012; // downward acceleration per frame
export const FLOOR_Y = -1.3; // shapes bounce here
export const BOUNCE = 0.55; // energy kept after a bounce
export const WORLD_HALF = 9; // characters/shapes stay within +/-9

// How close a shape must be to count as a hit / a catch.
export const HIT_RADIUS = 1.15; // shape vs character body
export const CATCH_RADIUS = 0.85; // shape vs basket opening (generous, so catching feels good)

const SHAPE_KINDS: readonly ShapeKind[] = ["cube", "icosahedron", "torus"];
const OUTFITS: readonly Outfit[] = ["hoodie", "overalls", "shirt"];

const pick = <T,>(items: readonly T[]): T =>
  items[Math.floor(Math.random() * items.length)];

// ---- Shape factory ------------------------------------------
// Returns a `make()` that produces a fresh falling Shape each call.
export const createShapeFactory = () => {
  let nextId = 1; // private id counter, lives in the closure

  const make = (x?: number, z?: number): Shape => {
    const id = nextId;
    nextId += 1;
    return {
      id,
      kind: pick(SHAPE_KINDS),
      color: randomColor(),
      position: [
        x ?? (Math.random() - 0.5) * 14,
        9 + Math.random() * 3,
        z ?? (Math.random() - 0.5) * 6,
      ],
      velocityY: 0,
      spinX: (Math.random() - 0.5) * 0.1,
      spinY: (Math.random() - 0.5) * 0.1,
      caught: false,
    };
  };

  return { make };
};

// ---- Character factory --------------------------------------
export const createCharacterFactory = () => {
  let nextId = 1;

  const make = (x?: number, z?: number): Character => {
    const id = nextId;
    nextId += 1;
    return {
      id,
      color: randomColor(),
      outfit: pick(OUTFITS),
      position: [
        x ?? (Math.random() - 0.5) * 12,
        0,
        z ?? (Math.random() - 0.5) * 6,
      ],
      reaction: "idle",
      reactionTimer: 0,
      held: false,
    };
  };

  return { make };
};

// ---- Pure helpers -------------------------------------------

// Advance one shape by one frame of gravity + bounce. Returns a
// new Shape object (we never mutate state directly).
export const stepShape = (shape: Shape): Shape => {
  if (shape.caught) {
    return shape;
  }
  const velocityY = shape.velocityY - GRAVITY;
  let y = shape.position[1] + velocityY;
  let nextVelocityY = velocityY;
  if (y < FLOOR_Y) {
    y = FLOOR_Y;
    nextVelocityY = -velocityY * BOUNCE;
  }
  return {
    ...shape,
    position: [shape.position[0], y, shape.position[2]],
    velocityY: nextVelocityY,
  };
};

// Distance on the horizontal (X/Z) plane only.
export const flatDistance = (a: Vec3, b: Vec3): number => {
  const dx = a[0] - b[0];
  const dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dz * dz);
};

// Is this shape currently falling toward (roughly above) a point?
export const isDangerAbove = (shape: Shape, point: Vec3): boolean => {
  return (
    !shape.caught &&
    shape.velocityY < 0 &&
    shape.position[1] > 0 &&
    flatDistance(shape.position, point) < 1.7
  );
};

// types.ts
// ============================================================
// All shared type definitions for The Sky is Falling.
// The prompt forbids the `any` type, so every shape of data the
// game passes around is described here explicitly.
// ============================================================

// The three kinds of falling object.
export type ShapeKind = "cube" | "icosahedron" | "torus";

// The three outfits a dinosaur can wear.
export type Outfit = "hoodie" | "overalls" | "shirt";

// A 3D position. We use a plain tuple (not THREE.Vector3) for
// state so it stays simple, serializable, and easy to type.
export type Vec3 = [number, number, number];

// One falling shape in the world.
export interface Shape {
  id: number;
  kind: ShapeKind;
  color: string;
  position: Vec3;
  velocityY: number; // vertical velocity, driven by gravity
  spinX: number; // tumble speed on X
  spinY: number; // tumble speed on Y
  caught: boolean; // true once it lands in a basket
}

// The reaction a character is currently playing. This single
// field drives the character's animation and speech bubble.
export type Reaction = "idle" | "watching" | "warning" | "ouch" | "safe" | "caught";

// One dinosaur character.
export interface Character {
  id: number;
  color: string;
  outfit: Outfit;
  position: Vec3;
  reaction: Reaction;
  reactionTimer: number; // counts down; when 0 the reaction resets to idle
  held: boolean; // true while the player is dragging this character
}

// The four sound effects the game can play.
export type SoundName = "warning" | "ouch" | "safe" | "caught";

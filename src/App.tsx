// App.tsx
// ============================================================
// The top-level component. It owns:
//  - game STATE (characters, shapes, muted) via useState
//  - per-frame refs that must not trigger re-renders via useRef
//  - the game loop, started in useEffect
//  - all collision detection (catch vs hit) and interaction
//
// HOOK NOTES (the prompt asks how hooks are used):
//  useState   -> data React must re-render for: the character
//                list, the shape list, and the muted flag.
//  useRef     -> data that changes every frame or must persist
//                without a re-render: the audio controller, the
//                two factories, the dragged-character id, and a
//                mutable mirror of state for the loop to read.
//  useEffect  -> starts the requestAnimationFrame loop once on
//                mount and cancels it on unmount (cleanup).
//  useCallback-> stabilises the button handlers so they are not
//                rebuilt every render.
// ============================================================

import { useState, useRef, useEffect, useCallback } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Vector3, Plane } from "three";

import type { Character, Shape } from "./lib/types";
import { createAudio } from "./lib/audio";
import { apiUrl } from "./lib/api";
import { BACKGROUND } from "./lib/palette";
import {
  createShapeFactory,
  createCharacterFactory,
  stepShape,
  flatDistance,
  isDangerAbove,
  HIT_RADIUS,
  CATCH_RADIUS,
  WORLD_HALF,
} from "./lib/gameLogic";

import { World } from "./components/World";
import { Dinosaur } from "./components/Dinosaur";
import { FallingShape } from "./components/FallingShape";
import { SpeechBubble } from "./components/SpeechBubble";
import { Controls } from "./components/Controls";
import { Leaderboard } from "./components/Leaderboard";
// ------------------------------------------------------------
// A small invisible floor used for click-to-drop and drag math:
// it raycasts the pointer onto the y = -1.1 plane.
// ------------------------------------------------------------
interface FloorProps {
  onDropAt: (x: number, z: number) => void;
  onDragTo: (x: number, z: number) => void;
}

const InteractiveFloor = ({ onDropAt, onDragTo }: FloorProps) => {
  const { camera, raycaster, pointer } = useThree();
  const plane = useRef(new Plane(new Vector3(0, 1, 0), 1.1));
  const hit = useRef(new Vector3());

  const project = (): { x: number; z: number } | null => {
    raycaster.setFromCamera(pointer, camera);
    const point = raycaster.ray.intersectPlane(plane.current, hit.current);
    if (point === null) {
      return null;
    }
    return { x: point.x, z: point.z };
  };

  const handleClick = () => {
    const p = project();
    if (p !== null) {
      onDropAt(p.x, p.z);
    }
  };

  const handleMove = (event: ThreeEvent<PointerEvent>) => {
    if (event.buttons === 1) {
      const p = project();
      if (p !== null) {
        onDragTo(p.x, p.z);
      }
    }
  };

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -1.1, 0]}
      onClick={handleClick}
      onPointerMove={handleMove}
      visible={false}
    >
      <planeGeometry args={[40, 40]} />
      <meshBasicMaterial />
    </mesh>
  );
};

// ------------------------------------------------------------
// Main App
// ------------------------------------------------------------
export const App = () => {
  // --- STATE: things React renders ---
  const [characters, setCharacters] = useState<Character[]>([]);
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [muted, setMuted] = useState<boolean>(false);
  // When the player is dragging a dinosaur, the camera must NOT
  // orbit — otherwise OrbitControls and the drag fight each other.
  const [orbitEnabled, setOrbitEnabled] = useState<boolean>(true);
  const [score, setScore] = useState<number>(0);
  const [saving, setSaving] = useState<boolean>(false);
  const [leaderboardKey, setLeaderboardKey] = useState<number>(0);

  // --- REFS: things the loop needs without causing re-renders ---
  const audioRef = useRef(createAudio());
  const shapeFactory = useRef(createShapeFactory());
  const characterFactory = useRef(createCharacterFactory());
  const draggedId = useRef<number | null>(null);
  // mirrors of state so the rAF loop always reads the latest data
  const charsRef = useRef<Character[]>([]);
  const shapesRef = useRef<Shape[]>([]);
  charsRef.current = characters;
  shapesRef.current = shapes;

  // --- seed the world once on mount ---
  useEffect(() => {
    const startChars: Character[] = [
      characterFactory.current.make(-5, 0),
      characterFactory.current.make(0, 0),
      characterFactory.current.make(5, 0),
    ];
    const startShapes: Shape[] = [];
    for (let i = 0; i < 4; i += 1) {
      startShapes.push(shapeFactory.current.make());
    }
    setCharacters(startChars);
    setShapes(startShapes);
  }, []);

  // --- THE GAME LOOP: runs once, cleaned up on unmount ---
  useEffect(() => {
    let spawnCountdown = 90;

    const tick = () => {
      // 1. advance every shape with gravity + bounce
      let nextShapes = shapesRef.current.map(stepShape);

      // 2. occasionally spawn a new shape
      spawnCountdown -= 1;
      if (spawnCountdown <= 0) {
        nextShapes = [...nextShapes, shapeFactory.current.make()];
        spawnCountdown = 80 + Math.floor(Math.random() * 60);
      }

      // 3. collision: catch (basket) vs hit (body)
      const chars = charsRef.current;
      const updatedChars = chars.map((c) => ({ ...c }));

      for (const shape of nextShapes) {
        if (shape.caught || shape.velocityY >= 0) {
          continue;
        }
        for (let i = 0; i < updatedChars.length; i += 1) {
          const c = updatedChars[i];
          // The basket is held UP in front of the dinosaur. The dino
          // group rests at y = -1.1 and the basket group sits at
          // y = 1.5 inside it, so the basket opening is at world
          // height ~0.4. The catch point is ~1.15 units in front.
          const BASKET_Y = 0.4;
          const basketPoint: [number, number, number] = [
            c.position[0],
            BASKET_Y,
            c.position[2] + 1.15,
          ];
          // horizontal alignment with the basket mouth
          const flatNear =
            flatDistance(shape.position, basketPoint) < CATCH_RADIUS;
          // the shape must also be near the basket's HEIGHT, not the floor
          const heightNear =
            Math.abs(shape.position[1] - BASKET_Y) < 0.6;
          const overBasket = flatNear && heightNear;

          const overBody =
            flatDistance(shape.position, c.position) < HIT_RADIUS * 0.5 &&
            shape.position[1] < 0.6;

          if (overBasket) {
            shape.caught = true;
            updatedChars[i] = {
              ...c,
              reaction: "caught",
              reactionTimer: 50,
            };
            setScore((s) => s + 1); // increment score on catch
            audioRef.current.play("caught");
          } else if (overBody && c.reaction !== "ouch") {
            updatedChars[i] = {
              ...c,
              reaction: "ouch",
              reactionTimer: 50,
            };
            audioRef.current.play("ouch");
          }
        }
      }

      // 4. update each character's reaction (danger watch + timers)
      for (let i = 0; i < updatedChars.length; i += 1) {
        const c = updatedChars[i];
        if (c.held) {
          continue;
        }
        // tick down an active reaction
        if (c.reactionTimer > 0) {
          const timer = c.reactionTimer - 1;
          updatedChars[i] = {
            ...c,
            reactionTimer: timer,
            reaction: timer <= 0 ? "idle" : c.reaction,
          };
          continue;
        }
        // not mid-reaction: is a shape falling toward me?
        const inDanger = nextShapes.some((s) =>
          isDangerAbove(s, c.position),
        );
        if (inDanger && c.reaction !== "warning") {
          updatedChars[i] = { ...c, reaction: "warning" };
          audioRef.current.play("warning");
        } else if (!inDanger && c.reaction === "warning") {
          updatedChars[i] = { ...c, reaction: "idle" };
        } else if (!inDanger && c.reaction === "idle") {
          // idle curiosity: occasionally glance up
          if (Math.random() < 0.004) {
            updatedChars[i] = { ...c, reaction: "watching", reactionTimer: 40 };
          }
        }
      }

      // 5. drop shapes that have shrunk away after being caught
      nextShapes = nextShapes.filter(
        (s) => !s.caught || s.position[1] > -5,
      );
      // keep the shape list from growing without bound
      if (nextShapes.length > 60) {
        nextShapes = nextShapes.slice(nextShapes.length - 60);
      }

      setShapes(nextShapes);
      setCharacters(updatedChars);
    };

    // Run the loop on a steady timer (~60 updates/sec). We use
    // setInterval rather than requestAnimationFrame because the
    // browser throttles requestAnimationFrame when the tab loses
    // focus — which was freezing the game whenever DevTools or
    // another window was clicked. setInterval keeps a steady pace.
    const intervalId = window.setInterval(tick, 1000 / 60);
    // CLEANUP: stop the loop when the component unmounts
    return () => window.clearInterval(intervalId);
  }, []);

  // keep the audio controller's muted flag in sync with state
  useEffect(() => {
    audioRef.current.setMuted(muted);
  }, [muted]);

  // --- button handlers, stabilised with useCallback ---
  const handleMakeItRain = useCallback(() => {
    audioRef.current.unlock();
    setShapes((prev) => {
      const extra: Shape[] = [];
      for (let i = 0; i < 12; i += 1) {
        extra.push(shapeFactory.current.make());
      }
      return [...prev, ...extra];
    });
  }, []);

  const handleAddCharacter = useCallback(() => {
    audioRef.current.unlock();
    setCharacters((prev) =>
      prev.length >= 8 ? prev : [...prev, characterFactory.current.make()],
    );
  }, []);

  const handleClearShapes = useCallback(() => {
    setShapes([]);
  }, []);

  const handleToggleMute = useCallback(() => {
    audioRef.current.unlock();
    setMuted((m) => !m);
  }, []);

  // Save the current score to the backend. Prompts the player for a name,
// POSTs to /api/scores, resets the in-game score on success.
const handleSaveScore = useCallback(async () => {
 if (score === 0) return;

 const rawName = window.prompt("Enter your name for the leaderboard:");
 if (rawName === null) return; // user cancelled
 const player_name = rawName.trim().slice(0, 50);
 if (player_name === "") {
 alert("Please enter a name to save your score.");
 return;
 }

 setSaving(true);
 try {
 const response = await fetch(apiUrl("/api/scores"), {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ player_name, score }),
 });
 if (!response.ok) {
 throw new Error(`Server responded with ${response.status}`);
 }
 await response.json();
 setScore(0);
 setLeaderboardKey((k) => k + 1); // trigger leaderboard refresh
 alert(`Score saved! Welcome to the leaderboard, ${player_name}.`);
 } catch (err) {
 const message = err instanceof Error ? err.message : "Unknown error";
 alert(`Could not save score: ${message}`);
 } finally {
 setSaving(false);
 }
}, [score]);

  // --- world interaction ---
  // grabbing a character starts a drag
  const handleGrab = useCallback((id: number) => {
    audioRef.current.unlock();
    draggedId.current = id;
    setOrbitEnabled(false); // freeze the camera while dragging a dino
    setCharacters((prev) =>
      prev.map((c) => (c.id === id ? { ...c, held: true } : c)),
    );
  }, []);

  // releasing the pointer ends a drag -> "safe!"
  useEffect(() => {
    const handleUp = () => {
      const id = draggedId.current;
      if (id === null) {
        return;
      }
      draggedId.current = null;
      setOrbitEnabled(true); // dragging done — camera can orbit again
      setCharacters((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, held: false, reaction: "safe", reactionTimer: 45 }
            : c,
        ),
      );
      audioRef.current.play("safe");
    };
    window.addEventListener("pointerup", handleUp);
    return () => window.removeEventListener("pointerup", handleUp);
  }, []);

  // dragging moves the held character along the floor
  const handleDragTo = useCallback((x: number, z: number) => {
    const id = draggedId.current;
    if (id === null) {
      return;
    }
    const cx = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, x));
    const cz = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, z));
    setCharacters((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, position: [cx, 0, cz] } : c,
      ),
    );
  }, []);

  // clicking empty floor drops a shape there + makes characters look
  const handleDropAt = useCallback((x: number, z: number) => {
    audioRef.current.unlock();
    if (draggedId.current !== null) {
      return; // a drag just ended; don't also drop
    }
    setShapes((prev) => [...prev, shapeFactory.current.make(x, z)]);
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        background: BACKGROUND,
        overflow: "hidden",
      }}
    >
      {/* touchAction: "none" stops the browser from treating a
          drag on the 3D canvas as a page scroll/pan — without
          this, dragging a dinosaur does not work. */}
      <Canvas
        camera={{ position: [0, 4, 14], fov: 55 }}
        style={{ touchAction: "none" }}
      >
        <color attach="background" args={[BACKGROUND]} />
        <World />

        <InteractiveFloor onDropAt={handleDropAt} onDragTo={handleDragTo} />

        {characters.map((c) => (
          <group key={c.id}>
            <Dinosaur character={c} onGrab={handleGrab} />
            <SpeechBubble reaction={c.reaction} position={c.position} />
          </group>
        ))}

        {shapes.map((s) => (
          <FallingShape key={s.id} shape={s} />
        ))}

        {/* OrbitControls lets the camera be dragged to orbit.
            makeDefault so our floor raycasts still work. */}
        <OrbitControls
          makeDefault
          enabled={orbitEnabled}
          enablePan={false}
          minDistance={8}
          maxDistance={22}
          maxPolarAngle={Math.PI / 2.1}
        />
      </Canvas>

      {/* title overlay */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 20,
          fontFamily: "system-ui, sans-serif",
          color: "#F0F2F6",
          pointerEvents: "none",
        }}
      >
        <div style={{ fontSize: "22px", fontWeight: 700 }}>
          The Sky is Falling
        </div>
        <div style={{ fontSize: "13px", color: "#9B5DE5" }}>
          catch the shapes &middot; drag a dino to move it
        </div>
      </div>

 

      {/* score overlay (top-right corner) */}
        <div
        style={{
        position: "absolute",
        top: 16,
        right: 20,
        fontFamily: "system-ui, sans-serif",
        color: "#F0F2F6",
        textAlign: "right",
        pointerEvents: "none",
        }}
        >
        <div style={{ fontSize: "13px", color: "#9B5DE5", marginBottom: 4 }}>
        SCORE
        </div>
        <div style={{ fontSize: "32px", fontWeight: 700 }}>{score}</div>
        </div>
        <Leaderboard refreshKey={leaderboardKey} />

      <Controls
        muted={muted}
        score={score}
        saving={saving}
        onMakeItRain={handleMakeItRain}
        onAddCharacter={handleAddCharacter}
        onClearShapes={handleClearShapes}
        onToggleMute={handleToggleMute}
        onSaveScore={handleSaveScore}
      />
    </div>
  );
};

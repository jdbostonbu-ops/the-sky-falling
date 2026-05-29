// Dinosaur.tsx
// ============================================================
// One dinosaur character, built entirely from basic geometry:
// sphere body, cone tail, cylinder neck, sphere head, box snout,
// cone spikes, cylinder legs, plus a woven basket. No models.
//
// All animation happens in useFrame. The component reads the
// character's `reaction` field and animates accordingly.
// ============================================================

import { useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Group, Color, MeshStandardMaterial } from "three";
import type { Character } from "../lib/types";

interface DinosaurProps {
  character: Character;
  onGrab: (id: number) => void;
}

// A simple woven basket: an open cylinder, a base disc, and a rim.
// It is positioned UP at hand height and pushed forward so the
// dinosaur looks like it is holding it out to catch shapes.
const Basket = () => {
  return (
    <group position={[0, 1.5, 1.15]}>
      {/* the open weave of the basket */}
      <mesh>
        <cylinderGeometry args={[0.5, 0.36, 0.5, 16, 1, true]} />
        <meshStandardMaterial color="#A9712E" roughness={0.85} side={2} />
      </mesh>
      {/* the solid base */}
      <mesh position={[0, -0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.36, 16]} />
        <meshStandardMaterial color="#A9712E" roughness={0.85} side={2} />
      </mesh>
      {/* the rim around the top */}
      <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.06, 8, 20]} />
        <meshStandardMaterial color="#C98A3E" roughness={0.8} />
      </mesh>
    </group>
  );
};

export const Dinosaur = ({ character, onGrab }: DinosaurProps) => {
  // useRef holds the THREE objects so useFrame can animate them
  // each frame WITHOUT triggering a React re-render.
  const groupRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const basketRef = useRef<Group>(null);
  // A direct ref to the body's MATERIAL. This is the reliable fix
  // for the "black dinosaur" bug: instead of searching the scene
  // graph and guessing the type, we hold the real material and
  // only touch its colour during the "ouch" flash.
  const bodyMatRef = useRef<MeshStandardMaterial>(null);

  // A stable base-colour object, reused so we do not allocate per frame.
  const baseColor = useRef(new Color(character.color));
  const hurtColor = useRef(new Color("#E24B4A"));

  useFrame((state) => {
    const group = groupRef.current;
    const head = headRef.current;
    const basket = basketRef.current;
    if (group === null || head === null || basket === null) {
      return;
    }
    const t = state.clock.elapsedTime;
    const [x, , z] = character.position;
    const reaction = character.reaction;

    // --- idle bob: a gentle up/down shift ---
    const bob = Math.sin(t * 2 + character.id) * 0.1;
    group.position.x = x;
    group.position.z = z;
    group.position.y = -1.1 + bob;

    // --- head: glance up when watching or warning, else look ahead ---
    const wantsUp =
      reaction === "watching" || reaction === "warning" ? -0.6 : -0.2;
    head.rotation.x += (wantsUp - head.rotation.x) * 0.12;

    // --- body turns to face the camera when warning ---
    const facingCamera = reaction === "warning";
    const targetY = facingCamera
      ? Math.atan2(
          state.camera.position.x - x,
          state.camera.position.z - z,
        )
      : Math.sin(t * 0.4 + character.id) * 0.25;
    group.rotation.y += (targetY - group.rotation.y) * 0.1;

    // --- "caught": lift the basket triumphantly ---
    const lift = reaction === "caught" ? 0.25 : 0;
    // 0 is the rest height; the inner <Basket> group already sits
    // at y=1.5, so this just nudges it up a little on a catch.
    basket.position.y += (lift - basket.position.y) * 0.2;

    // --- "ouch": flash red + squash, then recover ---
    const bodyMat = bodyMatRef.current;
    if (bodyMat !== null) {
      if (reaction === "ouch") {
        bodyMat.color.lerp(hurtColor.current, 0.3);
        const squash = 1 + Math.sin(t * 20) * 0.12;
        group.scale.set(squash, 2 - squash, squash);
      } else {
        // ease the colour back to the character's real colour
        bodyMat.color.lerp(baseColor.current, 0.2);
        group.scale.set(1, 1, 1);
      }
    }
  });

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation(); // don't let the click fall through to the floor
    onGrab(character.id);
  };

  // Choose the outfit colour.
  const outfitColor =
    character.outfit === "hoodie"
      ? "#FFD166"
      : character.outfit === "overalls"
        ? "#FF8A3D"
        : "#FF5CAD";

  return (
    <group ref={groupRef} onPointerDown={handlePointerDown}>
      {/* body — its material is held in a ref for the ouch flash */}
      <mesh position={[0, 0.9, 0]} scale={[1, 0.96, 1.3]}>
        <sphereGeometry args={[0.78, 20, 20]} />
        <meshStandardMaterial
          ref={bodyMatRef}
          color={character.color}
          roughness={0.62}
        />
      </mesh>

      {/* tail */}
      <mesh position={[0, 0.85, -1.15]} rotation={[-Math.PI / 2.3, 0, 0]}>
        <coneGeometry args={[0.3, 1.2, 12]} />
        <meshStandardMaterial color={character.color} roughness={0.62} />
      </mesh>

      {/* neck */}
      <mesh position={[0, 1.65, 0.5]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.24, 0.32, 0.75, 12]} />
        <meshStandardMaterial color={character.color} roughness={0.62} />
      </mesh>

      {/* head group — tilts up independently */}
      <group ref={headRef} position={[0, 2.05, 0.85]}>
        <mesh scale={[1, 0.9, 1.2]}>
          <sphereGeometry args={[0.42, 16, 16]} />
          <meshStandardMaterial color={character.color} roughness={0.62} />
        </mesh>
        {/* snout */}
        <mesh position={[0, -0.08, 0.4]}>
          <boxGeometry args={[0.32, 0.28, 0.36]} />
          <meshStandardMaterial color={character.color} roughness={0.62} />
        </mesh>
        {/* two white eyes with dark pupils */}
        {[-0.17, 0.17].map((ex) => (
          <group key={ex} position={[ex, 0.12, 0.32]}>
            <mesh>
              <sphereGeometry args={[0.13, 12, 12]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[0, 0, 0.09]}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <meshStandardMaterial color="#111111" />
            </mesh>
          </group>
        ))}
        {/* simple mouth — a thin dark box */}
        <mesh position={[0, -0.22, 0.5]}>
          <boxGeometry args={[0.22, 0.04, 0.05]} />
          <meshStandardMaterial color="#111111" />
        </mesh>
        {/* three spikes along the head */}
        {[0, 1, 2].map((s) => (
          <mesh key={s} position={[0, 0.38, -0.05 - s * 0.22]}>
            <coneGeometry args={[0.1, 0.22, 8]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* two legs */}
      {[-0.38, 0.38].map((lx) => (
        <mesh key={lx} position={[lx, 0.3, 0.1]}>
          <cylinderGeometry args={[0.17, 0.21, 0.55, 10]} />
          <meshStandardMaterial color={character.color} roughness={0.62} />
        </mesh>
      ))}

      {/* two arms — reaching forward and up to hold the basket */}
      {[-0.55, 0.55].map((ax) => (
        <mesh
          key={ax}
          position={[ax, 1.15, 0.75]}
          rotation={[-0.9, 0, ax < 0 ? 0.3 : -0.3]}
        >
          <cylinderGeometry args={[0.12, 0.14, 0.7, 10]} />
          <meshStandardMaterial color={character.color} roughness={0.62} />
        </mesh>
      ))}

      {/* clothes — an open cylinder band around the body */}
      <mesh position={[0, 0.92, 0]} scale={[1, 1, 1.3]}>
        <cylinderGeometry args={[0.9, 0.9, 0.66, 20, 1, true]} />
        <meshStandardMaterial color={outfitColor} roughness={0.75} side={2} />
      </mesh>

      {/* the basket */}
      <group ref={basketRef}>
        <Basket />
      </group>
    </group>
  );
};

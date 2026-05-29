// FallingShape.tsx
// ============================================================
// One falling shape — a cube, icosahedron, or torus.
// The physics (position, velocity) is computed in App.tsx and
// passed down; this component only renders and tumbles.
// ============================================================

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh } from "three";
import type { Shape } from "../lib/types";

interface FallingShapeProps {
  shape: Shape;
}

export const FallingShape = ({ shape }: FallingShapeProps) => {
  const meshRef = useRef<Mesh>(null);

  useFrame(() => {
    const mesh = meshRef.current;
    if (mesh === null) {
      return;
    }
    // position comes from state; tumbling is local visual flair
    mesh.position.set(
      shape.position[0],
      shape.position[1],
      shape.position[2],
    );
    mesh.rotation.x += shape.spinX;
    mesh.rotation.y += shape.spinY;
    // when caught, the shape shrinks away as if collected
    if (shape.caught) {
      const next = Math.max(0, mesh.scale.x - 0.06);
      mesh.scale.set(next, next, next);
    }
  });

  return (
    <mesh ref={meshRef}>
      {shape.kind === "cube" && <boxGeometry args={[0.6, 0.6, 0.6]} />}
      {shape.kind === "icosahedron" && (
        <icosahedronGeometry args={[0.45, 0]} />
      )}
      {shape.kind === "torus" && (
        <torusGeometry args={[0.38, 0.16, 8, 16]} />
      )}
      <meshStandardMaterial
        color={shape.color}
        emissive={shape.color}
        emissiveIntensity={0.2}
        metalness={0.4}
        roughness={0.3}
      />
    </mesh>
  );
};

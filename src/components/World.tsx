// World.tsx
// ============================================================
// The static environment: a grid floor, a starfield, and the
// lighting rig (ambient + cool blue key + warm orange fill).
// ============================================================

import { useMemo } from "react";
import { Float32BufferAttribute } from "three";
import { COOL_LIGHT, WARM_LIGHT, GRID_COLOR, STAR_COLOR } from "../lib/palette";

export const World = () => {
  // Build the starfield positions once and memoize them, so they
  // are not regenerated on every render.
  const starGeometry = useMemo(() => {
    const positions: number[] = [];
    for (let i = 0; i < 320; i += 1) {
      positions.push(
        (Math.random() - 0.5) * 100,
        Math.random() * 50,
        (Math.random() - 0.5) * 100,
      );
    }
    return new Float32BufferAttribute(positions, 3);
  }, []);

  return (
    <>
      {/* --- lighting --- */}
      {/* A bright near-white ambient light so every character is
          clearly visible no matter where it stands. This is the
          main fix for the "dinosaurs look dark" problem. */}
      <ambientLight intensity={1.6} color="#FFFFFF" />
      {/* A strong overhead light for general brightness + soft shadows feel. */}
      <directionalLight position={[5, 12, 8]} intensity={1.4} color="#FFFFFF" />
      {/* Two colored point lights add dimension (cool one side, warm
          the other). decay={0} keeps them from fading out before
          they reach the characters. */}
      <pointLight
        position={[9, 10, 8]}
        intensity={1.8}
        distance={0}
        decay={0}
        color={COOL_LIGHT}
      />
      <pointLight
        position={[-9, 6, -6]}
        intensity={1.5}
        distance={0}
        decay={0}
        color={WARM_LIGHT}
      />

      {/* --- grid floor --- */}
      <gridHelper
        args={[26, 26, GRID_COLOR, "#223047"]}
        position={[0, -1.99, 0]}
      />
      {/* a dark plane under the grid so shapes have something to land on */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <planeGeometry args={[26, 26]} />
        <meshStandardMaterial color="#141D2E" roughness={0.9} />
      </mesh>

      {/* --- starfield --- */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" {...starGeometry} />
        </bufferGeometry>
        <pointsMaterial color={STAR_COLOR} size={0.13} sizeAttenuation />
      </points>
    </>
  );
};

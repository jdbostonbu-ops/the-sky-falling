// SpeechBubble.tsx
// ============================================================
// A small speech bubble that floats above a character.
// Uses drei's <Html> so a normal DOM element can be positioned
// at a 3D point. The bubble text depends on the character's
// current reaction.
// ============================================================

import { Html } from "@react-three/drei";
import type { Reaction, Vec3 } from "../lib/types";

interface SpeechBubbleProps {
  reaction: Reaction;
  position: Vec3;
}

// Map a reaction to its bubble text + color. "idle" and "watching"
// show no bubble at all.
const bubbleFor = (
  reaction: Reaction,
): { text: string; color: string } | null => {
  if (reaction === "warning") {
    return { text: "move me!", color: "#FF8A3D" };
  }
  if (reaction === "ouch") {
    return { text: "ouch!", color: "#E24B4A" };
  }
  if (reaction === "safe") {
    return { text: "safe!", color: "#2ECCB6" };
  }
  if (reaction === "caught") {
    return { text: "got it!", color: "#4DA3FF" };
  }
  return null;
};

export const SpeechBubble = ({ reaction, position }: SpeechBubbleProps) => {
  const bubble = bubbleFor(reaction);
  if (bubble === null) {
    return null;
  }
  const [x, , z] = position;
  return (
    <Html position={[x, 2.0, z]} center distanceFactor={10}>
      <div
        style={{
          background: "#FFFFFF",
          color: bubble.color,
          fontWeight: 700,
          fontSize: "14px",
          fontFamily: "system-ui, sans-serif",
          padding: "4px 12px",
          borderRadius: "12px",
          whiteSpace: "nowrap",
          pointerEvents: "none",
          boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
        }}
      >
        {bubble.text}
      </div>
    </Html>
  );
};

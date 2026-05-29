// Controls.tsx
// ============================================================
// The four UI buttons. This is a plain React function component;
// all four actions are passed in as props from App.
// ============================================================

interface ControlsProps {
  muted: boolean;
  onMakeItRain: () => void;
  onAddCharacter: () => void;
  onClearShapes: () => void;
  onToggleMute: () => void;
}

// One button styling helper so all four share a look.
const buttonStyle = (background: string): React.CSSProperties => ({
  flex: 1,
  background,
  color: "#FFFFFF",
  border: "none",
  borderRadius: "10px",
  padding: "12px 8px",
  fontSize: "14px",
  fontWeight: 600,
  fontFamily: "system-ui, sans-serif",
  cursor: "pointer",
});

export const Controls = ({
  muted,
  onMakeItRain,
  onAddCharacter,
  onClearShapes,
  onToggleMute,
}: ControlsProps) => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        display: "flex",
        gap: "10px",
        padding: "16px",
      }}
    >
      <button style={buttonStyle("#1F4F8F")} onClick={onMakeItRain}>
        Make it rain
      </button>
      <button style={buttonStyle("#1D7D62")} onClick={onAddCharacter}>
        Add a character
      </button>
      <button style={buttonStyle("#C1502A")} onClick={onClearShapes}>
        Clear shapes
      </button>
      <button style={buttonStyle("#6D3FB0")} onClick={onToggleMute}>
        {muted ? "Unmute" : "Mute"}
      </button>
    </div>
  );
};

// Controls.tsx
// ============================================================
// The five UI buttons. Save Score is disabled until score > 0
// and shows "Saving..." while the POST is in flight.
// ============================================================

interface ControlsProps {
 muted: boolean;
 score: number;
 saving: boolean;
 onMakeItRain: () => void;
 onAddCharacter: () => void;
 onClearShapes: () => void;
 onToggleMute: () => void;
 onSaveScore: () => void;
}

// One button styling helper so all share a look.
const buttonStyle = (
 background: string,
 disabled: boolean = false,
): React.CSSProperties => ({
 flex: 1,
 background,
 color: "#FFFFFF",
 border: "none",
 borderRadius: "10px",
 padding: "12px 8px",
 fontSize: "14px",
 fontWeight: 600,
 fontFamily: "system-ui, sans-serif",
 cursor: disabled ? "not-allowed" : "pointer",
 opacity: disabled ? 0.5 : 1,
});

export const Controls = ({
 muted,
 score,
 saving,
 onMakeItRain,
 onAddCharacter,
 onClearShapes,
 onToggleMute,
 onSaveScore,
}: ControlsProps) => {
 const saveDisabled = saving || score === 0;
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
 <button
 style={buttonStyle("#E0B43A", saveDisabled)}
 onClick={onSaveScore}
 disabled={saveDisabled}
 >
 {saving ? "Saving..." : "Save Score"}
 </button>
 </div>
 );
};
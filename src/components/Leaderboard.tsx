// Leaderboard.tsx
// ============================================================
// Fetches the top 10 scores from /api/scores/top and renders
// them in a small panel. Implements the loading / data / error
// pattern from Day 4 of the lesson plan.
//
// The "refreshKey" prop lets the parent force a refetch — when
// the player saves a new score, App.tsx bumps the key and this
// component refetches automatically.
// ============================================================

import { useState, useEffect } from "react";
import { apiUrl } from "../lib/api";

interface Score {
 id: number;
 player_name: string;
 score: number;
 created_at: string;
}

interface LeaderboardProps {
 refreshKey: number;
}

export const Leaderboard = ({ refreshKey }: LeaderboardProps) => {
 const [scores, setScores] = useState<Score[]>([]);
 const [loading, setLoading] = useState<boolean>(true);
 const [error, setError] = useState<string | null>(null);

 useEffect(() => {
 let cancelled = false;

 const fetchScores = async () => {
 setLoading(true);
 setError(null);
 try {
 const response = await fetch(apiUrl("/api/scores/top"));
 if (!response.ok) {
 throw new Error(`Server responded with ${response.status}`);
 }
 const data: Score[] = await response.json();
 if (!cancelled) {
 setScores(data);
 }
 } catch (err) {
 if (!cancelled) {
 const message = err instanceof Error ? err.message : "Unknown error";
 setError(message);
 }
 } finally {
 if (!cancelled) {
 setLoading(false);
 }
 }
 };

 fetchScores();

 // CLEANUP: if the component unmounts (or refreshKey changes)
 // mid-fetch, ignore the response so we don't setState on a
 // dead component.
 return () => {
 cancelled = true;
 };
 }, [refreshKey]);

 return (
 <div
 style={{
 position: "absolute",
 top: 90,
 right: 20,
 width: 240,
 background: "rgba(10, 14, 26, 0.75)",
 border: "1px solid rgba(155, 93, 229, 0.4)",
 borderRadius: 12,
 padding: "14px 16px",
 fontFamily: "system-ui, sans-serif",
 color: "#F0F2F6",
 backdropFilter: "blur(8px)",
 }}
 >
 <div
 style={{
 fontSize: 12,
 fontWeight: 700,
 color: "#9B5DE5",
 letterSpacing: "0.08em",
 marginBottom: 10,
 }}
 >
 TOP 10 LEADERBOARD
 </div>

 {loading && (
 <div style={{ fontSize: 13, opacity: 0.6 }}>Loading scores...</div>
 )}

 {error && (
 <div style={{ fontSize: 13, color: "#E24B4A" }}>
 Could not load: {error}
 </div>
 )}

 {!loading && !error && scores.length === 0 && (
 <div style={{ fontSize: 13, opacity: 0.6 }}>
 No scores yet. Be the first!
 </div>
 )}

 {!loading && !error && scores.length > 0 && (
 <ol style={{ listStyle: "none", padding: 0, margin: 0 }}>
 {scores.map((entry, index) => (
 <li
 key={entry.id}
 style={{
 display: "flex",
 justifyContent: "space-between",
 alignItems: "center",
 padding: "6px 0",
 borderBottom:
 index < scores.length - 1
 ? "1px solid rgba(255,255,255,0.07)"
 : "none",
 fontSize: 13,
 }}
 >
 <span style={{ opacity: 0.6, width: 22 }}>
 {index + 1}.
 </span>
 <span style={{ flex: 1, marginLeft: 4 }}>
 {entry.player_name}
 </span>
 <span style={{ fontWeight: 700, color: "#FFD166" }}>
 {entry.score}
 </span>
 </li>
 ))}
 </ol>
 )}
 </div>
 );
};

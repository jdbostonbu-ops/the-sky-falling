import cors from "cors";
import express from "express";
import db from "./db.js";

const app = express();
const port = Number(process.env.PORT) || 3001;
const allowedOrigins = [
  "http://localhost:5173",
  "https://the-sky-falling.vercel.app",
];

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.post("/api/scores", (req, res) => {
  const playerName = req.body?.player_name;
  const score = req.body?.score;

  if (
    typeof playerName !== "string" ||
    playerName.trim().length === 0 ||
    playerName.trim().length > 50
  ) {
    res.status(400).json({ error: "player_name must be a non-empty string up to 50 characters." });
    return;
  }

  if (typeof score !== "number" || !Number.isInteger(score) || score < 0) {
    res.status(400).json({ error: "score must be a non-negative integer." });
    return;
  }

  const insertResult = db
    .prepare("INSERT INTO scores (player_name, score) VALUES (?, ?)")
    .run(playerName.trim(), score);

  const row = db
    .prepare("SELECT id, player_name, score, created_at FROM scores WHERE id = ?")
    .get(insertResult.lastInsertRowid);

  res.status(201).json(row);
});

app.get("/api/scores/top", (_req, res) => {
  const rows = db
    .prepare(
      `
        SELECT id, player_name, score, created_at
        FROM scores
        ORDER BY score DESC, created_at DESC
        LIMIT 10
      `,
    )
    .all();

  res.json(rows);
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

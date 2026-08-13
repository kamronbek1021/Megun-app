// server.js — MUGEN shaxsiy anime kuzatuv ilovasining backend serveri.
require("dotenv").config();
require("./bot");

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const store = require("./store");

const app = express();
const PORT = process.env.PORT || 3000;

const UPLOAD_DIR = path.join(__dirname, "public", "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `poster_${Date.now()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } });

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// --- API ---

app.get("/api/anime", (req, res) => {
  const { status, q } = req.query;
  let list = store.getAll();
  if (status === "watched") list = list.filter((a) => a.watched);
  if (status === "unwatched") list = list.filter((a) => !a.watched);
  if (q) list = list.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()));
  res.json(list);
});

app.get("/api/stats", (req, res) => {
  res.json(store.getStats());
});

app.post("/api/anime", upload.single("poster"), (req, res) => {
  const { name, watched } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Anime nomi kiritilmadi." });
  }
  const poster = req.file ? `/uploads/${req.file.filename}` : null;
  const entry = store.addAnime({
    name,
    poster,
    watched: watched === "true" || watched === true,
  });
  res.status(201).json(entry);
});

app.patch("/api/anime/:id/toggle", (req, res) => {
  const updated = store.toggleWatched(req.params.id);
  if (!updated) return res.status(404).json({ error: "Topilmadi." });
  res.json(updated);
});

app.post("/api/anime/:id/poster", upload.single("poster"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Rasm yuborilmadi." });
  const updated = store.updateAnime(req.params.id, {
    poster: `/uploads/${req.file.filename}`,
  });
  if (!updated) return res.status(404).json({ error: "Topilmadi." });
  res.json(updated);
});

app.delete("/api/anime/:id", (req, res) => {
  const ok = store.removeAnime(req.params.id);
  if (!ok) return res.status(404).json({ error: "Topilmadi." });
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`✨ MUGEN ilovasi ishga tushdi: http://localhost:${PORT}`);
});

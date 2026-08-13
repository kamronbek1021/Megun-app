// store.js — MUGEN uchun yagona ma'lumotlar manbai.
// Web ilova (server.js) va Telegram bot (bot.js) ikkalasi ham shu faylni
// ishlatadi, shuning uchun bittasida qo'shilgan anime ikkinchisida ham darrov ko'rinadi.

const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "data.json");

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = { anime: [], nextId: 1 };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  try {
    return JSON.parse(raw);
  } catch {
    return { anime: [], nextId: 1 };
  }
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function getAll() {
  return readDb().anime.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
}

function getByStatus(watched) {
  return getAll().filter((a) => a.watched === watched);
}

function findByName(query) {
  const q = query.trim().toLowerCase();
  return getAll().filter((a) => a.name.toLowerCase().includes(q));
}

function getById(id) {
  return readDb().anime.find((a) => a.id === Number(id));
}

function addAnime({ name, poster = null, watched = false }) {
  const db = readDb();
  const exists = db.anime.find(
    (a) => a.name.toLowerCase() === name.trim().toLowerCase()
  );
  if (exists) return exists;

  const entry = {
    id: db.nextId,
    name: name.trim(),
    poster,
    watched: Boolean(watched),
    addedAt: new Date().toISOString(),
  };
  db.anime.push(entry);
  db.nextId += 1;
  writeDb(db);
  return entry;
}

function updateAnime(id, patch) {
  const db = readDb();
  const idx = db.anime.findIndex((a) => a.id === Number(id));
  if (idx === -1) return null;
  db.anime[idx] = { ...db.anime[idx], ...patch };
  writeDb(db);
  return db.anime[idx];
}

function toggleWatched(id) {
  const db = readDb();
  const idx = db.anime.findIndex((a) => a.id === Number(id));
  if (idx === -1) return null;
  db.anime[idx].watched = !db.anime[idx].watched;
  writeDb(db);
  return db.anime[idx];
}

function removeAnime(id) {
  const db = readDb();
  const before = db.anime.length;
  db.anime = db.anime.filter((a) => a.id !== Number(id));
  writeDb(db);
  return db.anime.length < before;
}

function getStats() {
  const all = getAll();
  const watched = all.filter((a) => a.watched).length;
  return {
    total: all.length,
    watched,
    unwatched: all.length - watched,
    percent: all.length ? Math.round((watched / all.length) * 100) : 0,
  };
}

module.exports = {
  getAll,
  getByStatus,
  findByName,
  getById,
  addAnime,
  updateAnime,
  toggleWatched,
  removeAnime,
  getStats,
};

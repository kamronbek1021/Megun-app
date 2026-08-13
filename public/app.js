const panel = document.getElementById("panel");
const tiles = document.querySelectorAll(".tile");

function setClock() {
  const now = new Date();
  document.getElementById("clock").textContent = now.toLocaleTimeString("uz-UZ", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
setClock();
setInterval(setClock, 30000);

async function api(path, options = {}) {
  const res = await fetch(path, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Xatolik yuz berdi" }));
    throw new Error(err.error || "Xatolik yuz berdi");
  }
  return res.json();
}

async function refreshStats() {
  const s = await api("/api/stats");
  document.getElementById("q-total").textContent = s.total;
  document.getElementById("q-watched").textContent = s.watched;
  document.getElementById("q-unwatched").textContent = s.unwatched;
}

function animeCard(a) {
  const poster = a.poster
    ? `<img class="anime-poster" src="${a.poster}" alt="${a.name}">`
    : `<div class="anime-poster"></div>`;
  const date = new Date(a.addedAt).toLocaleDateString("uz-UZ");
  return `
    <div class="anime-card" data-id="${a.id}">
      ${poster}
      <div class="anime-info">
        <div class="anime-name">${a.name}</div>
        <div class="anime-date">${a.watched ? "✅ Ko'rilgan" : "⏳ Ko'rilmagan"} • ${date}</div>
      </div>
      <div class="anime-actions">
        <button class="mini-btn toggle" data-action="toggle" data-id="${a.id}">🔁</button>
        <button class="mini-btn del" data-action="delete" data-id="${a.id}">🗑</button>
      </div>
    </div>`;
}

function bindListActions(scopeEl, onChange) {
  scopeEl.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      if (btn.dataset.action === "toggle") {
        await api(`/api/anime/${id}/toggle`, { method: "PATCH" });
      } else if (btn.dataset.action === "delete") {
        if (!confirm("Ro'yxatdan o'chirilsinmi?")) return;
        await api(`/api/anime/${id}`, { method: "DELETE" });
      }
      await refreshStats();
      onChange();
    });
  });
}

async function renderProfile() {
  const s = await api("/api/stats");
  panel.innerHTML = `
    <h2>👤 Profilim</h2>
    <div class="stat-grid">
      <div class="stat-box"><div class="num">${s.total}</div><div class="label">Jami</div></div>
      <div class="stat-box"><div class="num">${s.watched}</div><div class="label">Ko'rilgan</div></div>
      <div class="stat-box"><div class="num">${s.unwatched}</div><div class="label">Qolgan</div></div>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${s.percent}%"></div></div>
    <p class="help-item">Progress: <b>${s.percent}%</b></p>
  `;
}

function renderSearch() {
  panel.innerHTML = `
    <h2>🔍 Qidiruv</h2>
    <div class="form-row">
      <input type="text" id="search-input" placeholder="Anime nomini yozing..." />
      <input type="file" id="poster-input" accept="image/*" />
      <label style="font-size:13px; color:var(--text-dim); display:flex; gap:6px; align-items:center;">
        <input type="checkbox" id="watched-check" style="width:auto;"> Men buni allaqachon ko'rganman
      </label>
      <button class="btn-primary" id="search-btn">Qo'shish / Qidirish</button>
    </div>
    <div id="search-results" class="anime-list"></div>
  `;

  const input = document.getElementById("search-input");
  const results = document.getElementById("search-results");

  async function runSearch() {
    const q = input.value.trim();
    if (!q) return;
    const list = await api(`/api/anime?q=${encodeURIComponent(q)}`);
    if (!list.length) {
      results.innerHTML = `<p class="empty-state">"${q}" topilmadi. Pastdagi tugma orqali qo'shishingiz mumkin.</p>`;
    } else {
      results.innerHTML = list.map(animeCard).join("");
      bindListActions(results, runSearch);
    }
  }
  input.addEventListener("input", runSearch);

  document.getElementById("search-btn").addEventListener("click", async () => {
    const name = input.value.trim();
    if (!name) return;
    const posterFile = document.getElementById("poster-input").files[0];
    const watched = document.getElementById("watched-check").checked;

    const fd = new FormData();
    fd.append("name", name);
    fd.append("watched", watched);
    if (posterFile) fd.append("poster", posterFile);

    await api("/api/anime", { method: "POST", body: fd });
    await refreshStats();
    input.value = "";
    document.getElementById("poster-input").value = "";
    document.getElementById("watched-check").checked = false;
    runSearch();
  });
}

async function renderList(status, title, emptyText) {
  const list = await api(`/api/anime?status=${status}`);
  panel.innerHTML = `
    <h2>${title}</h2>
    <div class="anime-list" id="list-wrap">
      ${list.length ? list.map(animeCard).join("") : `<p class="empty-state">${emptyText}</p>`}
    </div>
  `;
  const wrap = document.getElementById("list-wrap");
  bindListActions(wrap, () => renderList(status, title, emptyText));
}

async function renderTimeline() {
  const list = await api("/api/anime");
  panel.innerHTML = `
    <h2>🕒 Xronologiya</h2>
    <div class="anime-list" id="tl-wrap">
      ${list.length ? list.map(animeCard).join("") : `<p class="empty-state">Hali hech narsa qo'shilmagan.</p>`}
    </div>
  `;
  bindListActions(document.getElementById("tl-wrap"), renderTimeline);
}

function renderHelp() {
  panel.innerHTML = `
    <h2>❓ Yordam</h2>
    <div class="help-item"><b>👤 Profilim</b> — umumiy statistikangiz.</div>
    <div class="help-item"><b>🔍 Qidiruv</b> — anime nomini yozing: ro'yxatda bo'lsa ko'rasiz, bo'lmasa poster bilan qo'shasiz.</div>
    <div class="help-item"><b>✅ Ko'rilganlar / ⏳ Ko'rilmaganlar</b> — ikki alohida panel, 🔁 tugmasi bilan holatni almashtirasiz.</div>
    <div class="help-item"><b>🕒 Xronologiya</b> — qo'shilgan tartibda barcha anime'lar.</div>
    <div class="help-item">Bu yerda qo'shgan anime'laringiz Telegram botingizda ham qidirilganda chiqadi ✨</div>
  `;
}

const views = {
  profile: renderProfile,
  search: renderSearch,
  watched: () => renderList("watched", "✅ Ko'rilganlar", "Hali ko'rilgan anime yo'q."),
  unwatched: () => renderList("unwatched", "⏳ Ko'rilmaganlar", "Ko'rilmagan anime yo'q — barchasi ko'rilgan! 🎉"),
  timeline: renderTimeline,
  help: renderHelp,
};

tiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    tiles.forEach((t) => t.classList.remove("active"));
    tile.classList.add("active");
    views[tile.dataset.view]();
  });
});

// Boshlang'ich holat
refreshStats();
document.querySelector('[data-view="search"]').classList.add("active");
renderSearch();

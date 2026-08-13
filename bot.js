// bot.js — MUGEN Telegram boti.
// Kawaii botidagi kabi tugmali menyu, lekin faqat shaxsiy funksiyalar bilan:
// Profilim, Qidiruv, Xronologiya, Poster yuklash, Yordam.
// Kawaii Pass, Tavsiyalar va Reklama YO'Q — chunki bu shaxsiy ilova.

require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");
const store = require("./store");

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) {
  console.error(
    "❌ BOT_TOKEN topilmadi. .env faylida BOT_TOKEN=... qatorini to'ldiring."
  );
  process.exit(1);
}

const bot = new TelegramBot(TOKEN, { polling: true });

const PUBLIC_URL = process.env.PUBLIC_URL || "http://localhost:3000";
const IS_HTTPS = PUBLIC_URL.startsWith("https://");

// Kawaii'dagi "Web Site" chipiga o'xshash doimiy tugma — chatning pastki chap
// burchagida turadi va bosilganda ilovani Telegram ichida ochadi.
// Bu faqat HTTPS manzil bo'lganda ishlaydi (ya'ni deploy qilingandan keyin).
if (IS_HTTPS) {
  bot
    .setChatMenuButton({
      menu_button: { type: "web_app", text: "MUGEN", web_app: { url: PUBLIC_URL } },
    })
    .then(() => console.log("✅ 'Web Site' uslubidagi menyu tugmasi o'rnatildi."))
    .catch((err) => console.error("⚠️ Menyu tugmasini o'rnatib bo'lmadi:", err.message));
} else {
  console.log(
    "ℹ️ PUBLIC_URL hali https emas (localhost). Ilovani deploy qilgach, .env'da PUBLIC_URL'ni https manzilga o'zgartiring — shunda 'Open' tugmasi avtomatik yoqiladi."
  );
}

function openAppButton() {
  return IS_HTTPS
    ? { text: "🌐 MUGEN'ni ochish", web_app: { url: PUBLIC_URL } }
    : { text: "🌐 MUGEN'ni ochish", url: PUBLIC_URL };
}

// Har bir chat uchun vaqtinchalik holat (masalan: "qidiruv kutilmoqda")
const userState = {}; // { [chatId]: { mode: "search" | "await_poster_name" | "await_poster_photo", tempName?: string } }

const menuKeyboard = {
  reply_markup: {
    keyboard: [
      ["👤 Profilim", "🔍 Qidiruv"],
      ["🕒 Xronologiya", "🖼 Poster yuklash"],
      ["❓ Yordam"],
    ],
    resize_keyboard: true,
  },
};

function welcomeText() {
  return (
    "*⚡ MUGEN ga xush kelibsiz*\n\n" +
    "Bu — faqat sizga tegishli shaxsiy anime kuzatuv tizimi.\n" +
    "Ko'rgan va ko'rmagan anime'laringizni shu yerdan boshqarasiz.\n\n" +
    "Quyidagi menyudan birini tanlang 👇"
  );
}

bot.setMyCommands([
  { command: "start", description: "MUGEN botini ishga tushirish" },
  { command: "menu", description: "Asosiy menyuni ko'rsatish" },
]);

bot.onText(/\/start|\/menu/, async (msg) => {
  const chatId = msg.chat.id;
  userState[chatId] = null;
  // Telegram bitta xabarda ham pastki tugmalar (keyboard), ham inline tugma
  // (web_app) ni birga qabul qilmaydi — shuning uchun ikkita alohida xabar yuboramiz.
  await bot.sendMessage(chatId, welcomeText(), { parse_mode: "Markdown", ...menuKeyboard });
  await bot.sendMessage(chatId, "Ilovani to'g'ridan-to'g'ri shu yerdan oching 👇", {
    reply_markup: { inline_keyboard: [[openAppButton()]] },
  });
});

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text?.trim();
  if (!text || text.startsWith("/")) return;

  const state = userState[chatId];

  // --- Menyu tugmalari ---
  if (text === "👤 Profilim") {
    const s = store.getStats();
    userState[chatId] = null;
    return bot.sendMessage(
      chatId,
      `*👤 Profilim*\n\n` +
        `🎬 Jami anime: *${s.total}*\n` +
        `✅ Ko'rilgan: *${s.watched}*\n` +
        `⏳ Ko'rilmagan: *${s.unwatched}*\n` +
        `📊 Progress: *${s.percent}%*`,
      { parse_mode: "Markdown", ...menuKeyboard }
    );
  }

  if (text === "🔍 Qidiruv") {
    userState[chatId] = { mode: "search" };
    return bot.sendMessage(chatId, "Anime nomini yozing:", {
      reply_markup: { force_reply: true },
    });
  }

  if (text === "🕒 Xronologiya") {
    const all = store.getAll().slice(0, 10);
    userState[chatId] = null;
    if (!all.length) {
      return bot.sendMessage(chatId, "Hozircha ro'yxat bo'sh. Avval anime qo'shing 🔍", menuKeyboard);
    }
    const lines = all.map((a, i) => {
      const status = a.watched ? "✅" : "⏳";
      const date = new Date(a.addedAt).toLocaleDateString("uz-UZ");
      return `${i + 1}. ${status} *${a.name}* — ${date}`;
    });
    return bot.sendMessage(chatId, `*🕒 Xronologiya*\n\n${lines.join("\n")}`, {
      parse_mode: "Markdown",
      ...menuKeyboard,
    });
  }

  if (text === "🖼 Poster yuklash") {
    userState[chatId] = { mode: "await_poster_name" };
    return bot.sendMessage(chatId, "Qaysi anime uchun poster yuklaysiz? Nomini yozing:", {
      reply_markup: { force_reply: true },
    });
  }

  if (text === "❓ Yordam") {
    userState[chatId] = null;
    return bot.sendMessage(
      chatId,
      "*❓ Yordam*\n\n" +
        "👤 Profilim — statistikangiz\n" +
        "🔍 Qidiruv — anime nomini yozib, ko'rilgan/ko'rilmaganini bilib oling yoki yangi anime qo'shing\n" +
        "🕒 Xronologiya — so'nggi qo'shilgan anime'lar\n" +
        "🖼 Poster yuklash — anime uchun rasm biriktirish\n\n" +
        "Ilovada qo'shgan har bir anime shu yerda ham darrov ko'rinadi ✨",
      { parse_mode: "Markdown", ...menuKeyboard }
    );
  }

  // --- Holatga bog'liq javoblar ---
  if (state?.mode === "search") {
    userState[chatId] = null;
    const results = store.findByName(text);

    if (!results.length) {
      userState[chatId] = { mode: "confirm_add", tempName: text };
      return bot.sendMessage(
        chatId,
        `"*${text}*" ro'yxatda topilmadi.\nUni ko'rilmagan sifatida qo'shaymi?`,
        {
          parse_mode: "Markdown",
          reply_markup: {
            keyboard: [["✅ Ha, qo'shish"], ["🔙 Bekor qilish"]],
            resize_keyboard: true,
            one_time_keyboard: true,
          },
        }
      );
    }

    for (const anime of results.slice(0, 5)) {
      const caption =
        `*${anime.name}*\n` +
        `${anime.watched ? "✅ Ko'rilgan" : "⏳ Ko'rilmagan"}\n` +
        `📅 Qo'shilgan: ${new Date(anime.addedAt).toLocaleDateString("uz-UZ")}`;

      if (anime.poster) {
        const posterUrl = `${process.env.PUBLIC_URL || "http://localhost:3000"}${anime.poster}`;
        await bot
          .sendPhoto(chatId, posterUrl, { caption, parse_mode: "Markdown" })
          .catch(() => bot.sendMessage(chatId, caption, { parse_mode: "Markdown" }));
      } else {
        await bot.sendMessage(chatId, caption, { parse_mode: "Markdown" });
      }
    }
    return bot.sendMessage(chatId, "Menyuga qaytish 👇", menuKeyboard);
  }

  if (state?.mode === "confirm_add") {
    if (text === "✅ Ha, qo'shish") {
      const entry = store.addAnime({ name: state.tempName, watched: false });
      userState[chatId] = null;
      return bot.sendMessage(
        chatId,
        `"*${entry.name}*" ro'yxatga ⏳ ko'rilmagan sifatida qo'shildi.`,
        { parse_mode: "Markdown", ...menuKeyboard }
      );
    }
    userState[chatId] = null;
    return bot.sendMessage(chatId, "Bekor qilindi.", menuKeyboard);
  }

  if (state?.mode === "await_poster_name") {
    userState[chatId] = { mode: "await_poster_photo", tempName: text };
    return bot.sendMessage(chatId, `Endi "*${text}*" uchun rasmni yuboring 🖼`, {
      parse_mode: "Markdown",
    });
  }

  // Menyudan tashqari erkin matn kelsa — yordam ko'rsatamiz
  return bot.sendMessage(chatId, "Menyudan birini tanlang 👇", menuKeyboard);
});

bot.on("photo", async (msg) => {
  const chatId = msg.chat.id;
  const state = userState[chatId];
  if (state?.mode !== "await_poster_photo") return;

  const fileId = msg.photo[msg.photo.length - 1].file_id;
  const fileLink = await bot.getFileLink(fileId);

  let entry = store.findByName(state.tempName)[0];
  if (!entry) entry = store.addAnime({ name: state.tempName, watched: false });

  store.updateAnime(entry.id, { poster: fileLink }); // eslatma: bu tashqi telegram havolasi
  userState[chatId] = null;

  return bot.sendMessage(
    chatId,
    `"*${entry.name}*" uchun poster saqlandi ✅`,
    { parse_mode: "Markdown", ...menuKeyboard }
  );
});

console.log("🤖 MUGEN Telegram boti ishga tushdi...");

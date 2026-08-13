# ⚡ MUGEN — Shaxsiy Anime Kuzatuv Tizimi

Kawaii botining tuzilishidan ilhomlangan, lekin **faqat sizga tegishli** shaxsiy
ilova + Telegram bot. Ko'rgan va ko'rmagan anime'laringizni bitta joyda
kuzatib borasiz. Ilovada qo'shgan anime botda ham, botda qo'shgan anime
ilovada ham ko'rinadi — ikkalasi bitta `data.json` faylini ishlatadi.

## Nima bor

- **Web ilova** (`server.js` + `public/`) — brauzerda ochiladigan shaxsiy panel:
  Profilim, Qidiruv (poster yuklash bilan), Ko'rilganlar, Ko'rilmaganlar, Xronologiya, Yordam.
- **Telegram bot** (`bot.js`) — xuddi shu menyu tuzilishi, faqat Kawaii Pass,
  Tavsiyalar va Reklama yo'q. Anime nomini yozsangiz, holatini (ko'rilgan/
  ko'rilmagan) va posterini darhol ko'rsatadi.

## 1-qadam — kerakli dasturlar

Kompyuteringizda **Node.js** (18-versiya yoki undan yuqori) o'rnatilgan bo'lishi kerak.
Tekshirish: terminalga `node -v` yozing.

## 2-qadam — bog'liqliklarni o'rnatish

Loyiha papkasini VS Code'da ochgach, terminalda (Terminal → New Terminal):

```bash
npm install
```

## 3-qadam — Telegram bot tokenini olish

1. Telegram'da **@BotFather** ga yozing.
2. `/newbot` buyrug'ini yuboring, botga nom va username bering (masalan `MugenAnimeBot`).
3. Sizga beriladigan tokenni nusxalang.
4. Loyiha ichidagi `.env.example` faylini nusxalab, nomini `.env` ga o'zgartiring.
5. `.env` faylini oching va shunday to'ldiring:

```
BOT_TOKEN=sizning_tokeningiz_shu_yerda
PORT=3000
PUBLIC_URL=http://localhost:3000
```

## 4-qadam — ishga tushirish

Ikkita alohida terminal oynasi kerak bo'ladi (ikkalasi ham bir vaqtda ishlaydi):

**1-terminal — web ilova:**
```bash
npm start
```
So'ng brauzerda oching: **http://localhost:3000**

**2-terminal — Telegram bot:**
```bash
npm run bot
```
Endi Telegram'da botingizga `/start` yozing.

## Qanday ishlaydi

- Ilovada **🔍 Qidiruv** bo'limiga anime nomini yozsangiz — agar u ro'yxatda
  bo'lsa ko'rasiz, bo'lmasa poster biriktirib qo'shishingiz mumkin.
- **✅ Ko'rilganlar** va **⏳ Ko'rilmaganlar** — alohida ikki panel, har bir
  anime kartasidagi 🔁 tugmasi bilan holatni almashtirasiz.
- Telegram botda **🔍 Qidiruv** tugmasini bosib anime nomini yozsangiz, bot
  xuddi shu ma'lumotlar bazasidan qidirib, holati va (bo'lsa) posterini yuboradi.
- Bot orqali yuklangan posterlar Telegram'ning vaqtinchalik havolasi orqali
  ko'rsatiladi — doimiy saqlash uchun posterni ilova (web) orqali yuklash tavsiya etiladi.

## Papka tuzilishi

```
mugen-app/
├── server.js        # Web ilova serveri (REST API)
├── bot.js            # Telegram bot
├── store.js          # Ikkalasi ham ishlatadigan umumiy ma'lumotlar bazasi
├── data.json          # Anime ro'yxati shu yerda saqlanadi
├── public/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── assets/mascot.svg
│   └── uploads/        # Yuklangan posterlar
├── .env.example
└── package.json
```

## Internetga chiqarish (GitHub + Render orqali, bepul)

1. Loyihani GitHub'ga yuklang (VS Code terminalida):
   ```bash
   git init
   git add .
   git commit -m "MUGEN v1"
   ```
   Keyin GitHub'da yangi repository yarating va ko'rsatilgan buyruqlar bilan push qiling.

2. **render.com** ga GitHub hisobingiz bilan kiring → **New +** → **Blueprint** →
   repository'ingizni tanlang. Render loyihadagi `render.yaml` faylini avtomatik topadi.

3. Render so'raganda ikkita muhit o'zgaruvchisini kiriting:
   - `BOT_TOKEN` — BotFather'dan olgan tokeningiz
   - `PUBLIC_URL` — bu qadamda hali bo'sh qoldiring (keyingi qadamda to'ldiramiz)

4. Deploy tugagach, Render sizga shunga o'xshash manzil beradi:
   `https://mugen-app-xxxx.onrender.com`. Shu manzilni nusxalab, Render
   dashboard'ida **Environment** bo'limiga kirib `PUBLIC_URL` qiymatini shu
   manzilga o'zgartiring va **Save** qiling — u avtomatik qayta ishga tushadi.

5. Endi Telegram botingizga `/start` yozing — pastki chap burchakda Kawaii'dagi
   **"Web Site"** chipiga o'xshash **"MUGEN"** tugmasi paydo bo'ladi, bosilganda
   ilova to'g'ridan-to'g'ri Telegram ichida ochiladi. Shuningdek xush kelibsiz
   xabari ostida ham "🌐 MUGEN'ni ochish" tugmasi chiqadi.

> **Eslatma:** Render'ning bepul rejasi 15 daqiqa harakatsizlikdan keyin
> serverni "uxlatadi" — birinchi so'rov 30-60 soniya sekinroq ochilishi mumkin,
> bu normal holat. Shuningdek bepul rejada fayl tizimi vaqti-vaqti bilan
> tozalanishi mumkin — agar `data.json` va posterlar doimiy saqlanishi muhim
> bo'lsa, keyinchalik pullik "Persistent Disk" qo'shish kerak bo'ladi.

## Eslatma

Bu ilova to'liq shaxsiy foydalanish uchun mo'ljallangan — tashqi foydalanuvchilar,
to'lov tizimi yoki reklama yo'q. `data.json` faylini zaxira nusxalab yuring —
barcha anime ma'lumotlaringiz shu yerda saqlanadi.

# Bek.cs2 — Telegram Bot

Virtual CS2 case-opening o'yini. **Real pul yoki real Steam savdosi yo'q** — faqat "ochko" deb ataladigan o'yin ichi valyutasi bilan ishlaydi. Har bir case'ning yutish ehtimoli ochiq ko'rsatiladi.

## 1. Kerakli dasturlar

- [Node.js](https://nodejs.org) (18-versiya yoki undan yuqori) — kompyuteringizga o'rnating.

## 2. Bot yaratish va token olish

1. Telegram'da **@BotFather** ga yozing.
2. `/newbot` buyrug'ini yuboring.
3. Botga nom bering (masalan `Bek CS2`) va username bering (masalan `bek_cs2_bot`, oxiri `_bot` bilan tugashi shart).
4. BotFather sizga token beradi — bunday ko'rinishda:
   `7123456789:AAExampleTokenHereDontShareIt`
5. Bu tokenni hech kimga bermang — bu sizning botingizni to'liq boshqarish kaliti.

## 3. Loyihani sozlash

Terminalda loyiha papkasiga o'ting va quyidagilarni bajaring:

```bash
npm install
```

Keyin `.env.example` faylining nusxasini oling va nomini `.env` ga o'zgartiring:

```bash
cp .env.example .env
```

`.env` faylini oching va `BOT_TOKEN` qatoriga BotFather'dan olgan tokeningizni qo'ying:

```
BOT_TOKEN=7123456789:AAExampleTokenHereDontShareIt
```

## 4. Botni ishga tushirish

```bash
npm start
```

Terminalda `✅ Bek.cs2 bot ishga tushdi.` degan xabarni ko'rsangiz — tayyor! Endi Telegram'da o'z botingizni toping (username orqali) va `/start` bosing.

To'xtatish uchun terminalda `Ctrl+C` bosing.

## 5. Fayllar tuzilishi

- `bot.js` — botning asosiy mantig'i (buyruqlar, tugmalar)
- `cases.js` — case'lar va skinlar ro'yxati (shu yerdan narx/foizlarni o'zgartirasiz)
- `db.js` — foydalanuvchi ma'lumotlarini saqlash (`data/users.json` fayliga yozadi)
- `.env` — sizning maxfiy tokeningiz (hech qachon boshqalarga yubormang yoki GitHub'ga yuklamang)

## 6. Case'larni o'zgartirish

`cases.js` faylini oching. Har bir case ichida:

```js
{ name: 'AK-47 | Crimson Line', rarity: 'restricted', value: 450, chance: 8 }
```

- `value` — bu skin sotilganda necha ochko berilishi
- `chance` — foiz bilan tushish ehtimoli (bitta case ichidagi barcha `chance`lar yig'indisi 100 bo'lishi kerak)

## 7. Botni doimiy ishlatish (ixtiyoriy)

Agar botni kompyuteringizni o'chirgandan keyin ham ishlab turishini xohlasangiz, uni serverga (masalan VPS) joylashtirish va `pm2` kabi vosita bilan fonda ishga tushirish kerak bo'ladi. Bu keyingi bosqich — hozircha kompyuteringizda test qilib ko'ring.

## Muhim eslatma

Bu loyiha to'liq o'quv/portfolio maqsadida yaratilgan. U hech qanday real pul operatsiyasi, real Steam savdosi yoki to'lov tizimi bilan bog'lanmaydi va bog'lanmasligi kerak.

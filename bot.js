/* =========================================================
   BEK.CS2 TELEGRAM BOT
   100% VIRTUAL — real pul yoki real Steam savdosi yo'q.
   Ishga tushirish: README.md faylini o'qing.
   ========================================================= */

require('dotenv').config();
const { Telegraf, Markup } = require('telegraf');
const { CASES, RARITY_EMOJI, RARITY_LABEL, pickWeightedItem, getCaseById } = require('./cases');
const { getUser, updateUser, DAILY_BONUS_AMOUNT, DAILY_BONUS_COOLDOWN_MS } = require('./db');

const BOT_TOKEN = process.env.BOT_TOKEN || '8869753492:AAGJowmGku0xoEvP9f22q-kdL7V6FuqT55A';
if(!BOT_TOKEN){
  console.error('XATO: BOT_TOKEN topilmadi. .env faylini tekshiring (README.md ga qarang).');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

function fmt(n){
  return Math.round(n).toLocaleString('en-US');
}

// ---------- ASOSIY MENYU ----------
function mainMenuKeyboard(){
  return Markup.inlineKeyboard([
    [Markup.button.callback('📦 Case\'lar', 'menu_cases')],
    [Markup.button.callback('🎒 Inventar', 'menu_inventory'), Markup.button.callback('🎁 Kunlik bonus', 'daily_bonus')],
  ]);
}

function welcomeText(user){
  return (
`🔫 <b>BEK.CS2</b> ga xush kelibsiz!

Bu — to'liq <b>virtual</b> case-opening o'yini. Real pul yoki real Steam savdosi yo'q, faqat "ochko" deb ataladigan o'yin ichi valyutasi bor.

💰 Balansingiz: <b>${fmt(user.balance)} ochko</b>

Quyidagi tugmalardan birini tanlang:`
  );
}

bot.start((ctx) => {
  const user = getUser(ctx.from.id);
  ctx.reply(welcomeText(user), { parse_mode: 'HTML', ...mainMenuKeyboard() });
});

bot.command('menu', (ctx) => {
  const user = getUser(ctx.from.id);
  ctx.reply(welcomeText(user), { parse_mode: 'HTML', ...mainMenuKeyboard() });
});

// ---------- CASE RO'YXATI ----------
function caseListKeyboard(){
  const rows = CASES.map(c => [
    Markup.button.callback(`${c.emoji} ${c.name} — ${fmt(c.price)} ochko`, `open_case:${c.id}`)
  ]);
  rows.push([Markup.button.callback('⬅️ Orqaga', 'menu_main')]);
  return Markup.inlineKeyboard(rows);
}

bot.action('menu_cases', async (ctx) => {
  await ctx.answerCbQuery();
  const text = '📦 <b>Case\'lar</b>\n\nHar bir case ichidagi ehtimolliklar ochiq — case nomini bosganda to\'liq jadval ko\'rasiz.';
  await ctx.editMessageText(text, { parse_mode: 'HTML', ...caseListKeyboard() });
});

bot.action('menu_main', async (ctx) => {
  await ctx.answerCbQuery();
  const user = getUser(ctx.from.id);
  await ctx.editMessageText(welcomeText(user), { parse_mode: 'HTML', ...mainMenuKeyboard() });
});

// ---------- CASE DETALI (ehtimolliklar jadvali) ----------
function caseDetailText(c){
  const sorted = [...c.items].sort((a,b) => b.chance - a.chance);
  const lines = sorted.map(item =>
    `${RARITY_EMOJI[item.rarity]} ${item.name} — <code>${fmt(item.value)}</code> ochko (${item.chance}%)`
  );
  return (
`${c.emoji} <b>${c.name}</b>
${c.desc}

Narxi: <b>${fmt(c.price)} ochko</b>

<b>Ehtimolliklar jadvali:</b>
${lines.join('\n')}`
  );
}

function caseDetailKeyboard(c){
  return Markup.inlineKeyboard([
    [Markup.button.callback(`🎰 Ochish — ${fmt(c.price)} ochko`, `spin:${c.id}`)],
    [Markup.button.callback('⬅️ Orqaga', 'menu_cases')],
  ]);
}

bot.action(/open_case:(.+)/, async (ctx) => {
  await ctx.answerCbQuery();
  const c = getCaseById(ctx.match[1]);
  if(!c) return;
  await ctx.editMessageText(caseDetailText(c), { parse_mode: 'HTML', ...caseDetailKeyboard(c) });
});

// ---------- CASE OCHISH (spin) ----------
const SPIN_FRAMES = ['🎰 Ochilmoqda.', '🎰 Ochilmoqda..', '🎰 Ochilmoqda...'];

bot.action(/spin:(.+)/, async (ctx) => {
  const c = getCaseById(ctx.match[1]);
  if(!c) return await ctx.answerCbQuery('Case topilmadi');

  const user = getUser(ctx.from.id);
  if(user.balance < c.price){
    return ctx.answerCbQuery('Balansingiz yetarli emas!', { show_alert: true });
  }
  if(user.pending){
    return ctx.answerCbQuery('Avval joriy natijani sotish yoki saqlashni tanlang.', { show_alert: true });
  }

  await ctx.answerCbQuery();

  // Pulni yechib olamiz
  updateUser(ctx.from.id, (u) => { u.balance -= c.price; });

  // "Aylanish" effekti — xabarni bir necha marta tahrirlab, kutish hissi yaratamiz
  await ctx.editMessageText(SPIN_FRAMES[0]);
  for(let i = 1; i < SPIN_FRAMES.length; i++){
    await sleep(500);
    try{ await ctx.editMessageText(SPIN_FRAMES[i]); }catch(e){}
  }
  await sleep(700);

  // G'olib itemni tanlaymiz
  const winner = pickWeightedItem(c.items);
  updateUser(ctx.from.id, (u) => { u.pending = { ...winner, caseId: c.id }; });

  const resultText =
`🎉 <b>Siz yutdingiz:</b>

${RARITY_EMOJI[winner.rarity]} <b>${winner.name}</b>
${RARITY_LABEL[winner.rarity]} · <code>${fmt(winner.value)}</code> ochko

Nima qilamiz?`;

  await ctx.editMessageText(resultText, {
    parse_mode: 'HTML',
    ...Markup.inlineKeyboard([
      [Markup.button.callback(`💰 Sotish — ${fmt(winner.value)} ochko`, 'sell_pending')],
      [Markup.button.callback('🎒 Inventarga saqlash', 'keep_pending')],
    ])
  });
});

function sleep(ms){ return new Promise(res => setTimeout(res, ms)); }

// ---------- SOTISH / SAQLASH ----------
bot.action('sell_pending', async (ctx) => {
  const user = getUser(ctx.from.id);
  if(!user.pending) return ctx.answerCbQuery('Sotiladigan narsa yo\'q.');

  const value = user.pending.value;
  updateUser(ctx.from.id, (u) => {
    u.balance += value;
    u.pending = null;
  });

  await ctx.answerCbQuery(`Sotildi! +${fmt(value)} ochko`);
  const updated = getUser(ctx.from.id);
  await ctx.editMessageText(
    `✅ Sotildi! Balansingiz: <b>${fmt(updated.balance)} ochko</b>`,
    { parse_mode: 'HTML', ...mainMenuKeyboard() }
  );
});

bot.action('keep_pending', async (ctx) => {
  const user = getUser(ctx.from.id);
  if(!user.pending) return ctx.answerCbQuery('Saqlaydigan narsa yo\'q.');

  const item = user.pending;
  updateUser(ctx.from.id, (u) => {
    u.inventory.push({ ...item, wonAt: Date.now() });
    u.pending = null;
  });

  await ctx.answerCbQuery('Inventarga saqlandi!');
  await ctx.editMessageText(
    `🎒 <b>${item.name}</b> inventaringizga saqlandi.`,
    { parse_mode: 'HTML', ...mainMenuKeyboard() }
  );
});

// ---------- INVENTAR ----------
function inventoryText(user){
  if(user.inventory.length === 0){
    return '🎒 <b>Inventaringiz bo\'sh.</b>\n\nCase ochib, birinchi skiningizni oling!';
  }
  const total = user.inventory.reduce((s, i) => s + i.value, 0);
  const lines = user.inventory.map((item, idx) =>
    `${idx + 1}. ${RARITY_EMOJI[item.rarity]} ${item.name} — <code>${fmt(item.value)}</code> ochko`
  );
  return (
`🎒 <b>Inventaringiz</b> (${user.inventory.length} ta)
Umumiy qiymat: <b>${fmt(total)} ochko</b>

${lines.join('\n')}

Sotish uchun raqamni tanlang:`
  );
}

function inventoryKeyboard(user){
  const rows = user.inventory.map((item, idx) => [
    Markup.button.callback(`💰 #${idx + 1} sotish (${fmt(item.value)})`, `sell_inv:${idx}`)
  ]);
  rows.push([Markup.button.callback('⬅️ Orqaga', 'menu_main')]);
  return Markup.inlineKeyboard(rows);
}

bot.action('menu_inventory', async (ctx) => {
  await ctx.answerCbQuery();
  const user = getUser(ctx.from.id);
  await ctx.editMessageText(inventoryText(user), { parse_mode: 'HTML', ...inventoryKeyboard(user) });
});

bot.action(/sell_inv:(\d+)/, async (ctx) => {
  const idx = Number(ctx.match[1]);
  const user = getUser(ctx.from.id);
  const item = user.inventory[idx];
  if(!item) return ctx.answerCbQuery('Topilmadi.');

  updateUser(ctx.from.id, (u) => {
    u.balance += item.value;
    u.inventory.splice(idx, 1);
  });

  await ctx.answerCbQuery(`Sotildi! +${fmt(item.value)} ochko`);
  const updated = getUser(ctx.from.id);
  await ctx.editMessageText(inventoryText(updated), { parse_mode: 'HTML', ...inventoryKeyboard(updated) });
});

// ---------- KUNLIK BONUS ----------
bot.action('daily_bonus', async (ctx) => {
  const user = getUser(ctx.from.id);
  const elapsed = Date.now() - (user.lastBonus || 0);

  if(elapsed < DAILY_BONUS_COOLDOWN_MS){
    const remain = DAILY_BONUS_COOLDOWN_MS - elapsed;
    const h = Math.floor(remain / 3600000);
    const m = Math.floor((remain % 3600000) / 60000);
    return ctx.answerCbQuery(`Yana ${h} soat ${m} daqiqadan keyin oling.`, { show_alert: true });
  }

  updateUser(ctx.from.id, (u) => {
    u.balance += DAILY_BONUS_AMOUNT;
    u.lastBonus = Date.now();
  });

  const updated = getUser(ctx.from.id);
  await ctx.answerCbQuery(`+${DAILY_BONUS_AMOUNT} ochko olindi!`, { show_alert: true });
  await ctx.editMessageText(welcomeText(updated), { parse_mode: 'HTML', ...mainMenuKeyboard() });
});

// ---------- ISHGA TUSHIRISH ----------
bot.launch().then(() => {
  console.log('✅ Bek.cs2 bot ishga tushdi. To\'xtatish uchun Ctrl+C bosing.');
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));

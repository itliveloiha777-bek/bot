/* =========================================================
   ODDIY "BAZA" — hamma foydalanuvchi ma'lumotlari
   data/users.json faylida saqlanadi. Katta loyiha uchun
   real baza (SQLite/Postgres) kerak bo'ladi, lekin
   boshlash uchun bu usul yetarli va tushunarli.
   ========================================================= */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'users.json');

const STARTING_BALANCE = 500;
const DAILY_BONUS_AMOUNT = 300;
const DAILY_BONUS_COOLDOWN_MS = 24 * 60 * 60 * 1000;

function ensureDataFile(){
  if(!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if(!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}), 'utf-8');
}

function loadAll(){
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  try{ return JSON.parse(raw); }catch(e){ return {}; }
}

function saveAll(all){
  fs.writeFileSync(DATA_FILE, JSON.stringify(all, null, 2), 'utf-8');
}

function getUser(userId){
  const all = loadAll();
  const key = String(userId);
  if(!all[key]){
    all[key] = {
      balance: STARTING_BALANCE,
      inventory: [],       // [{name, rarity, value, wonAt}]
      lastBonus: 0,        // timestamp
      pending: null,       // hozir ochilgan, hali sotilmagan/saqlanmagan item
    };
    saveAll(all);
  }
  return all[key];
}

function updateUser(userId, updater){
  const all = loadAll();
  const key = String(userId);
  if(!all[key]){
    all[key] = { balance: STARTING_BALANCE, inventory: [], lastBonus: 0, pending: null };
  }
  updater(all[key]);
  saveAll(all);
  return all[key];
}

module.exports = {
  getUser,
  updateUser,
  STARTING_BALANCE,
  DAILY_BONUS_AMOUNT,
  DAILY_BONUS_COOLDOWN_MS,
};

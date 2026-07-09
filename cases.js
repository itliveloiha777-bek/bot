/* =========================================================
   BEK.CS2 — CASE VA SKIN MA'LUMOTLARI
   Bu yerdagi barcha skin nomlari o'ylab topilgan (fictional).
   Har bir case ichidagi "chance" (foiz) yig'indisi = 100
   ========================================================= */

const RARITY_EMOJI = {
  consumer:   '⚪️',
  industrial: '🔵',
  milspec:    '🔷',
  restricted: '🟣',
  classified: '🩷',
  covert:     '🔴',
  knife:      '🟡',
};

const RARITY_LABEL = {
  consumer:   'Consumer',
  industrial: 'Industrial',
  milspec:    'Mil-Spec',
  restricted: 'Restricted',
  classified: 'Classified',
  covert:     'Covert',
  knife:      'Gold / Pichoq',
};

const CASES = [
  {
    id: 'recruit',
    name: 'Recruit Case',
    price: 150,
    emoji: '📦',
    desc: 'Boshlang\'ich darajadagi case. Arzon, lekin har doim biror narsa chiqadi.',
    items: [
      { name: 'Glock-18 | Sandstorm',    rarity: 'consumer',   value: 30,   chance: 45 },
      { name: 'P250 | Steel Frame',      rarity: 'industrial', value: 70,   chance: 28 },
      { name: 'MP9 | Circuit Wave',      rarity: 'milspec',    value: 160,  chance: 16 },
      { name: 'AK-47 | Crimson Line',    rarity: 'restricted', value: 450,  chance: 8  },
      { name: 'AWP | Solar Drift',       rarity: 'classified', value: 1400, chance: 2.5},
      { name: 'Karambit | Phantom Edge', rarity: 'knife',      value: 6000, chance: 0.5},
    ]
  },
  {
    id: 'operator',
    name: 'Operator Case',
    price: 450,
    emoji: '🧰',
    desc: 'O\'rta darajadagi case. Noyob skinlar ehtimoli yuqoriroq.',
    items: [
      { name: 'MAC-10 | Neon Static',       rarity: 'industrial', value: 120,   chance: 35 },
      { name: 'M4A4 | Void Runner',         rarity: 'milspec',    value: 280,   chance: 30 },
      { name: 'Desert Eagle | Iron Hex',    rarity: 'restricted', value: 650,   chance: 20 },
      { name: 'AWP | Nebula Veil',          rarity: 'classified', value: 1800,  chance: 10 },
      { name: 'AK-47 | Widowmaker',         rarity: 'covert',     value: 4200,  chance: 4  },
      { name: 'Butterfly Knife | Obsidian', rarity: 'knife',      value: 12000, chance: 1  },
    ]
  },
  {
    id: 'legendary',
    name: 'Legendary Case',
    price: 1000,
    emoji: '💼',
    desc: 'Eng qimmat case. Kam sonli, lekin eng qadrli skinlar shu yerda.',
    items: [
      { name: 'FAMAS | Static Grid',     rarity: 'milspec',    value: 350,   chance: 30 },
      { name: 'M4A1-S | Ashen Coil',     rarity: 'restricted', value: 800,   chance: 28 },
      { name: 'AWP | Ember Circuit',     rarity: 'classified', value: 2200,  chance: 22 },
      { name: 'AK-47 | Bloodstone',      rarity: 'covert',     value: 5500,  chance: 15 },
      { name: 'M9 Bayonet | Royal Gold', rarity: 'knife',      value: 15000, chance: 4  },
      { name: 'Karambit | Dragon Claw',  rarity: 'knife',      value: 40000, chance: 1  },
    ]
  },
];

// Vaznli tasodifiy tanlov — har bir item o'zining "chance" foiziga mos ehtimol bilan chiqadi
function pickWeightedItem(items){
  const total = items.reduce((s, i) => s + i.chance, 0);
  let r = Math.random() * total;
  for(const item of items){
    if(r < item.chance) return item;
    r -= item.chance;
  }
  return items[items.length - 1];
}

function getCaseById(id){
  return CASES.find(c => c.id === id) || null;
}

module.exports = { CASES, RARITY_EMOJI, RARITY_LABEL, pickWeightedItem, getCaseById };

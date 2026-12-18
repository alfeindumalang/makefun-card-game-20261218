// Lentera Kartu — mesin duel murni (tanpa DOM).
// Semua aturan hidup di sini supaya bisa diuji headless dari Node (test-sim.mjs)
// dan dipakai apa adanya oleh UI browser. Acak selalu dari RNG seeded (mulberry32)
// yang keadaannya disimpan di dalam state, jadi satu seed = satu duel yang sama.

export const BOARD_MAX = 5;
export const HAND_MAX = 7;
export const MANA_MAX = 8;
export const HERO_HP = 20;

export const ELEMENTS = {
  api:   { label: 'Api',   color: '#ff7a45', deep: '#8f2d12', glow: '#ffc46b' },
  air:   { label: 'Air',   color: '#4db8e8', deep: '#14507a', glow: '#a8e6ff' },
  daun:  { label: 'Daun',  color: '#7ac74f', deep: '#2e5d1e', glow: '#d2f0a8' },
  petir: { label: 'Petir', color: '#ffd23f', deep: '#8a6410', glow: '#fff3a6' },
};

export const ABILITIES = {
  serbu:   { label: 'Serbu',   text: 'Bisa menyerang di giliran ia dimainkan.' },
  perisai: { label: 'Perisai', text: 'Menahan damage pertama yang diterimanya.' },
  ledak:   { label: 'Ledak',   text: 'Saat mati: 2 damage ke pahlawan lawan.' },
  sedot:   { label: 'Sedot',   text: 'Saat menyerang: pahlawanmu pulih sebesar damage-nya.' },
  racun:   { label: 'Racun',   text: 'Minion yang ia lukai langsung mati.' },
  panggil: { label: 'Panggil', text: 'Saat dimainkan: panggil Kunang Penjaga 1/1.' },
  benteng: { label: 'Benteng', text: 'Saat dimainkan: pahlawanmu +3 armor.' },
};

// Pool 18 kartu unik. art = jenis siluet SVG yang digambar UI.
export const CARD_POOL = [
  { id: 'kunang',    name: 'Kunang Senja',    cost: 1, atk: 2, hp: 1, el: 'petir', ability: 'serbu',   art: 'firefly' },
  { id: 'katak',     name: 'Katak Rawa',      cost: 1, atk: 1, hp: 3, el: 'air',   ability: 'racun',   art: 'frog' },
  { id: 'kupu',      name: 'Kupu Lentera',    cost: 2, atk: 2, hp: 2, el: 'daun',  ability: 'panggil', art: 'butterfly' },
  { id: 'ikan',      name: 'Ikan Petir',      cost: 2, atk: 3, hp: 2, el: 'petir', ability: null,      art: 'fish' },
  { id: 'penyu',     name: 'Penyu Karang',    cost: 2, atk: 1, hp: 5, el: 'air',   ability: 'perisai', art: 'turtle' },
  { id: 'sawah',     name: 'Penjaga Sawah',   cost: 3, atk: 3, hp: 4, el: 'daun',  ability: 'benteng', art: 'scarecrow' },
  { id: 'rusa',      name: 'Rusa Daun',       cost: 3, atk: 4, hp: 3, el: 'daun',  ability: 'serbu',   art: 'deer' },
  { id: 'ular',      name: 'Ular Kabut',      cost: 3, atk: 2, hp: 4, el: 'air',   ability: 'racun',   art: 'snake' },
  { id: 'burung',    name: 'Burung Hantu',    cost: 3, atk: 3, hp: 3, el: 'petir', ability: 'sedot',   art: 'owl' },
  { id: 'banteng',   name: 'Banteng Api',     cost: 4, atk: 5, hp: 4, el: 'api',   ability: null,      art: 'bull' },
  { id: 'kepiting',  name: 'Kepiting Bara',   cost: 4, atk: 3, hp: 6, el: 'api',   ability: 'ledak',   art: 'crab' },
  { id: 'monyet',    name: 'Monyet Rembulan', cost: 4, atk: 4, hp: 4, el: 'daun',  ability: 'panggil', art: 'monkey' },
  { id: 'naga',      name: 'Naga Kecil',      cost: 5, atk: 5, hp: 5, el: 'api',   ability: 'ledak',   art: 'dragon' },
  { id: 'harimau',   name: 'Harimau Senja',   cost: 5, atk: 6, hp: 4, el: 'api',   ability: 'serbu',   art: 'tiger' },
  { id: 'buaya',     name: 'Buaya Sungai',    cost: 5, atk: 4, hp: 7, el: 'air',   ability: 'sedot',   art: 'croc' },
  { id: 'garuda',    name: 'Garuda Muda',     cost: 6, atk: 6, hp: 6, el: 'petir', ability: 'perisai', art: 'bird' },
  { id: 'badak',     name: 'Badak Benteng',   cost: 6, atk: 5, hp: 9, el: 'daun',  ability: 'benteng', art: 'rhino' },
  { id: 'merak',     name: 'Merak Fajar',     cost: 7, atk: 8, hp: 7, el: 'petir', ability: 'sedot',   art: 'peacock' },
];

export const TOKEN = { id: 'kunang-token', name: 'Kunang Penjaga', cost: 0, atk: 1, hp: 1, el: 'petir', ability: null, art: 'firefly' };

const DECK_RECIPE = [
  ['kunang', 2], ['katak', 2], ['kupu', 2], ['ikan', 2], ['penyu', 1],
  ['sawah', 2], ['rusa', 2], ['ular', 1], ['burung', 2], ['banteng', 2],
  ['kepiting', 1], ['monyet', 1], ['naga', 1], ['harimau', 1], ['buaya', 1],
  ['garuda', 1], ['badak', 1], ['merak', 1],
]; // total 26 -> dipangkas ke 24 di buildDeck agar kurva biaya tetap ramping

export function cardById(id) {
  if (id === TOKEN.id) return TOKEN;
  return CARD_POOL.find((c) => c.id === id) ?? null;
}

// --- RNG seeded: mulberry32, state disimpan sebagai angka di game state ---
export function nextRandom(state) {
  state.rng = (state.rng + 0x6d2b79f5) >>> 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function shuffle(state, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom(state) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildDeck(state) {
  const ids = [];
  for (const [id, n] of DECK_RECIPE) for (let i = 0; i < n; i++) ids.push(id);
  shuffle(state, ids);
  return ids.slice(0, 24);
}

let uidCounter = 1;
export function makeMinion(def) {
  return {
    uid: uidCounter++,
    defId: def.id, name: def.name, el: def.el, ability: def.ability, art: def.art,
    atk: def.atk, hp: def.hp, maxHp: def.hp,
    shield: def.ability === 'perisai',
    sick: def.ability !== 'serbu', // baru turun: belum boleh menyerang kecuali Serbu
    attacked: false,
  };
}

function makePlayer(name) {
  return {
    name, heroHp: HERO_HP, armor: 0,
    hand: [], deck: [], board: [],
    mana: 0, maxMana: 0, fatigue: 0, turnsTaken: 0,
    stats: { played: 0, damageDealt: 0, minionsLost: 0 },
  };
}

export function createGame(seed, difficulty = 'sedang') {
  const state = {
    seed: seed >>> 0,
    rng: (seed >>> 0) || 1,
    difficulty,
    players: [makePlayer('Penjaga Senja'), makePlayer('Penjaga Kabut')],
    active: 0,
    turn: 1,
    winner: null, // 0 | 1 | 'draw'
    log: [],
  };
  for (const p of state.players) p.deck = buildDeck(state);
  drawCards(state, 0, 3);
  drawCards(state, 1, 4); // pemain kedua dapat kartu ekstra sebagai kompensasi
  state.players[1].armor = 2; // ...dan selapis kabut pelindung, penyeimbang giliran pertama
  beginTurn(state, 0, { skipDraw: true });
  pushLog(state, 'Duel dimulai. Nyalakan lentera, jaga senja!');
  return state;
}

export function pushLog(state, text) {
  state.log.push(text);
  if (state.log.length > 60) state.log.splice(0, state.log.length - 60);
}

export function drawCards(state, pIdx, n) {
  const p = state.players[pIdx];
  const drawn = [];
  for (let i = 0; i < n; i++) {
    if (p.deck.length === 0) {
      p.fatigue += 1;
      damageHero(state, pIdx, p.fatigue, 'kelelahan');
      pushLog(state, `${p.name} kehabisan kartu — lelah ${p.fatigue} damage.`);
      continue;
    }
    const id = p.deck.pop();
    if (p.hand.length >= HAND_MAX) {
      pushLog(state, `Tangan ${p.name} penuh, ${cardById(id).name} terbakar.`);
      continue;
    }
    p.hand.push(id);
    drawn.push(id);
  }
  return drawn;
}

export function beginTurn(state, pIdx, { skipDraw = false } = {}) {
  const p = state.players[pIdx];
  state.active = pIdx;
  p.turnsTaken += 1;
  p.maxMana = Math.min(MANA_MAX, p.turnsTaken);
  p.mana = p.maxMana;
  for (const m of p.board) { m.sick = false; m.attacked = false; }
  if (!skipDraw) drawCards(state, pIdx, 1);
}

export function damageHero(state, pIdx, amount, source = '') {
  const p = state.players[pIdx];
  let left = amount;
  const absorbed = Math.min(p.armor, left);
  p.armor -= absorbed;
  left -= absorbed;
  p.heroHp -= left;
  checkWinner(state);
  return { absorbed, hpLost: left, source };
}

function checkWinner(state) {
  if (state.winner !== null) return;
  const [a, b] = state.players;
  if (a.heroHp <= 0 && b.heroHp <= 0) state.winner = 'draw';
  else if (b.heroHp <= 0) state.winner = 0;
  else if (a.heroHp <= 0) state.winner = 1;
  if (state.winner !== null) {
    pushLog(state, state.winner === 'draw'
      ? 'Kedua lentera padam bersamaan — seri!'
      : `${state.players[state.winner].name} memenangkan duel!`);
  }
}

// Damage ke minion; mengembalikan damage yang benar-benar masuk (0 bila perisai menahan).
function damageMinion(state, ownerIdx, minion, amount, { poison = false } = {}) {
  if (amount <= 0) return 0;
  if (minion.shield) {
    minion.shield = false;
    pushLog(state, `Perisai ${minion.name} menahan damage.`);
    return 0;
  }
  minion.hp -= amount;
  if (poison && minion.hp > 0) {
    minion.hp = 0;
    pushLog(state, `Racun merenggut ${minion.name}.`);
  }
  return amount;
}

// Sapu minion mati, picu Ledak. Diulang karena Ledak bisa membunuh pahlawan di tengah jalan.
function sweepDead(state) {
  let changed = true;
  while (changed) {
    changed = false;
    for (let pIdx = 0; pIdx < 2; pIdx++) {
      const p = state.players[pIdx];
      const dead = p.board.filter((m) => m.hp <= 0);
      if (dead.length === 0) continue;
      changed = true;
      p.board = p.board.filter((m) => m.hp > 0);
      for (const m of dead) {
        p.stats.minionsLost += 1;
        pushLog(state, `${m.name} gugur.`);
        if (m.ability === 'ledak') {
          pushLog(state, `${m.name} meledak — 2 damage ke pahlawan lawan!`);
          damageHero(state, 1 - pIdx, 2, 'ledak');
        }
      }
    }
  }
  checkWinner(state);
}

export function canPlay(state, pIdx, handIdx) {
  const p = state.players[pIdx];
  if (state.winner !== null) return { ok: false, reason: 'Duel sudah selesai.' };
  if (state.active !== pIdx) return { ok: false, reason: 'Bukan giliranmu.' };
  const def = cardById(p.hand[handIdx]);
  if (!def) return { ok: false, reason: 'Kartu tidak ada.' };
  if (def.cost > p.mana) return { ok: false, reason: `Lentera kurang: butuh ${def.cost}, punya ${p.mana}.` };
  if (p.board.length >= BOARD_MAX) return { ok: false, reason: 'Papan penuh (maks 5).' };
  return { ok: true, def };
}

export function playCard(state, pIdx, handIdx) {
  const check = canPlay(state, pIdx, handIdx);
  if (!check.ok) return check;
  const p = state.players[pIdx];
  const def = check.def;
  p.hand.splice(handIdx, 1);
  p.mana -= def.cost;
  const minion = makeMinion(def);
  p.board.push(minion);
  p.stats.played += 1;
  pushLog(state, `${p.name} memainkan ${def.name} (${def.atk}/${def.hp}).`);
  if (def.ability === 'panggil' && p.board.length < BOARD_MAX) {
    p.board.push(makeMinion(TOKEN));
    pushLog(state, `${def.name} memanggil Kunang Penjaga 1/1.`);
  }
  if (def.ability === 'benteng') {
    p.armor += 3;
    pushLog(state, `${p.name} +3 armor (total ${p.armor}).`);
  }
  return { ok: true, minion };
}

export function readyAttackers(state, pIdx) {
  return state.players[pIdx].board.filter((m) => !m.sick && !m.attacked && m.atk > 0);
}

// target: { type: 'hero' } atau { type: 'minion', uid }
export function attack(state, pIdx, attackerUid, target) {
  if (state.winner !== null) return { ok: false, reason: 'Duel sudah selesai.' };
  if (state.active !== pIdx) return { ok: false, reason: 'Bukan giliranmu.' };
  const me = state.players[pIdx];
  const foe = state.players[1 - pIdx];
  const attacker = me.board.find((m) => m.uid === attackerUid);
  if (!attacker) return { ok: false, reason: 'Penyerang tidak ada di papan.' };
  if (attacker.sick) return { ok: false, reason: `${attacker.name} baru turun, tunggu giliran berikutnya.` };
  if (attacker.attacked) return { ok: false, reason: `${attacker.name} sudah menyerang.` };

  attacker.attacked = true;
  let dealt = 0;
  if (target.type === 'hero') {
    dealt = attacker.atk;
    damageHero(state, 1 - pIdx, dealt, attacker.name);
    pushLog(state, `${attacker.name} menghantam ${foe.name} sebesar ${dealt}.`);
  } else {
    const victim = foe.board.find((m) => m.uid === target.uid);
    if (!victim) return { ok: false, reason: 'Target tidak ada.' };
    dealt = damageMinion(state, 1 - pIdx, victim, attacker.atk, { poison: attacker.ability === 'racun' });
    const back = damageMinion(state, pIdx, attacker, victim.atk, { poison: victim.ability === 'racun' });
    pushLog(state, `${attacker.name} menyerang ${victim.name} (${dealt} damage, balas ${back}).`);
  }
  me.stats.damageDealt += dealt;
  if (attacker.ability === 'sedot' && dealt > 0) {
    const healed = Math.min(dealt, HERO_HP - me.heroHp);
    me.heroHp += healed;
    if (healed > 0) pushLog(state, `Sedot ${attacker.name} memulihkan ${me.name} +${healed}.`);
  }
  sweepDead(state);
  return { ok: true, dealt };
}

export function endTurn(state, pIdx) {
  if (state.winner !== null) return { ok: false, reason: 'Duel sudah selesai.' };
  if (state.active !== pIdx) return { ok: false, reason: 'Bukan giliranmu.' };
  const next = 1 - pIdx;
  if (next === 0) state.turn += 1;
  pushLog(state, next === 0 ? '— Giliranmu —' : '— Giliran Kabut —');
  beginTurn(state, next);
  return { ok: true };
}

// --- AI: satu langkah per panggilan supaya UI bisa menganimasikan tiap aksi ---
function aiChoosePlay(state, pIdx) {
  const p = state.players[pIdx];
  const options = p.hand
    .map((id, i) => ({ i, def: cardById(id) }))
    .filter(({ def }) => def.cost <= p.mana && p.board.length < BOARD_MAX);
  if (options.length === 0) return null;
  if (state.difficulty === 'mudah' && nextRandom(state) < 0.35) return null; // AI mudah kadang menahan kartu
  // Utamakan kurva biaya: kartu termahal yang muat, seri dipecah nilai atk+hp.
  options.sort((a, b) => (b.def.cost - a.def.cost) || ((b.def.atk + b.def.hp) - (a.def.atk + a.def.hp)));
  if (state.difficulty === 'mudah') return options[Math.floor(nextRandom(state) * options.length)].i;
  return options[0].i;
}

function aiChooseAttack(state, pIdx) {
  const me = state.players[pIdx];
  const foe = state.players[1 - pIdx];
  const ready = readyAttackers(state, pIdx);
  if (ready.length === 0) return null;
  const attacker = ready[0];

  // Lethal: total serangan siap cukup untuk menghabisi pahlawan lawan -> semua ke wajah.
  const totalAtk = ready.reduce((s, m) => s + m.atk, 0);
  if (totalAtk >= foe.heroHp + foe.armor) return { attackerUid: attacker.uid, target: { type: 'hero' } };

  if (state.difficulty === 'mudah' && nextRandom(state) < 0.5) {
    const targets = [{ type: 'hero' }, ...foe.board.map((m) => ({ type: 'minion', uid: m.uid }))];
    return { attackerUid: attacker.uid, target: targets[Math.floor(nextRandom(state) * targets.length)] };
  }

  // Trade efisien: bunuh target bernilai tinggi, sebisa mungkin tetap hidup.
  let best = null;
  for (const victim of foe.board) {
    const kills = victim.shield ? false : (attacker.atk >= victim.hp || attacker.ability === 'racun');
    const survives = attacker.shield || victim.atk < attacker.hp;
    const value = victim.atk * 2 + victim.hp + (victim.ability ? 2 : 0);
    let score = -Infinity;
    if (kills && survives) score = 100 + value;
    else if (kills && victim.atk >= 4) score = 60 + value; // rela tukar demi ancaman besar
    else if (victim.shield && attacker.atk <= 2) score = 40 + value; // pecahkan perisai pakai serangan kecil
    if (state.difficulty === 'sulit' && victim.ability === 'ledak') score -= 25; // jangan picu ledak sembarangan
    if (score > (best?.score ?? -Infinity)) best = { score, victim };
  }
  if (best && best.score > 0) return { attackerUid: attacker.uid, target: { type: 'minion', uid: best.victim.uid } };

  // Tidak ada trade bagus: tekan pahlawan, kecuali AI mudah yang kadang ragu.
  if (state.difficulty === 'mudah' && nextRandom(state) < 0.25) return null;
  return { attackerUid: attacker.uid, target: { type: 'hero' } };
}

// Jalankan satu aksi AI. Mengembalikan deskripsi aksi, atau {type:'end'} bila giliran selesai.
export function aiStep(state, pIdx) {
  if (state.winner !== null || state.active !== pIdx) return { type: 'end' };
  const playIdx = aiChoosePlay(state, pIdx);
  if (playIdx !== null) {
    const res = playCard(state, pIdx, playIdx);
    if (res.ok) return { type: 'play', minion: res.minion };
  }
  const atk = aiChooseAttack(state, pIdx);
  if (atk) {
    const res = attack(state, pIdx, atk.attackerUid, atk.target);
    if (res.ok) return { type: 'attack', ...atk, dealt: res.dealt };
  }
  endTurn(state, pIdx);
  return { type: 'end' };
}

export function aiTakeTurn(state, pIdx, maxSteps = 40) {
  const actions = [];
  for (let i = 0; i < maxSteps && state.winner === null && state.active === pIdx; i++) {
    const step = aiStep(state, pIdx);
    actions.push(step);
    if (step.type === 'end') break;
  }
  return actions;
}

// Bantu UI/test menyusun keadaan tertentu (mode screenshot) secara deterministik.
export function spawnMinion(state, pIdx, defId, { ready = true, hp = null } = {}) {
  const def = cardById(defId);
  const m = makeMinion(def);
  m.sick = !ready;
  if (hp !== null) m.hp = hp;
  state.players[pIdx].board.push(m);
  return m;
}

export function assertInvariants(state) {
  const problems = [];
  state.players.forEach((p, i) => {
    if (p.board.length > BOARD_MAX) problems.push(`pemain ${i} papan ${p.board.length} > ${BOARD_MAX}`);
    if (p.hand.length > HAND_MAX) problems.push(`pemain ${i} tangan ${p.hand.length} > ${HAND_MAX}`);
    if (p.mana < 0) problems.push(`pemain ${i} mana negatif ${p.mana}`);
    if (p.maxMana > MANA_MAX) problems.push(`pemain ${i} maxMana ${p.maxMana} > ${MANA_MAX}`);
    if (p.heroHp > HERO_HP) problems.push(`pemain ${i} heroHp ${p.heroHp} > ${HERO_HP}`);
    for (const m of p.board) if (m.hp <= 0) problems.push(`minion mati masih di papan: ${m.name}`);
  });
  return problems;
}

// Lentera Kartu — UI browser. Aturan duel ada di engine.js (murni, teruji headless);
// file ini hanya menggambar keadaan, menerima klik/keyboard, dan menganimasikan aksi AI.

import {
  ABILITIES, BOARD_MAX, ELEMENTS, aiStep, attack, canPlay, cardById, createGame,
  endTurn, playCard, pushLog, readyAttackers, spawnMinion,
} from './engine.js';
import { creatureSvg, elementIcon, heroSvg } from './art.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotSeed = Number(params.get('seed') ?? 7) >>> 0;

let screen = 'title';
let difficulty = 'sedang';
let game = null;
let selectedHand = null;
let selectedAttacker = null;
let busy = false;
let muted = false;
let hint = '';
const score = { player: 0, ai: 0 };

const app = document.getElementById('app');
const fx = document.getElementById('fx');
const live = document.getElementById('live');

/* ---------------- kunang-kunang latar (posisi deterministik) ---------------- */
(function fireflies() {
  const box = document.getElementById('fireflies');
  let s = 1234567;
  const rnd = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 42; i++) {
    const f = document.createElement('span');
    f.className = 'fly';
    f.style.left = `${(rnd() * 98).toFixed(1)}%`;
    f.style.top = `${(18 + rnd() * 74).toFixed(1)}%`;
    f.style.animationDelay = `${(rnd() * 6).toFixed(1)}s`;
    f.style.animationDuration = `${(5 + rnd() * 6).toFixed(1)}s`;
    box.appendChild(f);
  }
})();

/* ---------------- suara synth kecil (tanpa file) ---------------- */
let audioCtx = null;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, delay = 0, slideTo = null) {
  if (muted) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* audio belum diizinkan browser: diam saja */ }
}
function sfx(name) {
  if (name === 'click') tone(660, 0.07, 'triangle', 0.04);
  else if (name === 'play') { tone(523, 0.1, 'triangle', 0.05); tone(784, 0.14, 'triangle', 0.05, 0.07); }
  else if (name === 'attack') tone(220, 0.18, 'square', 0.045, 0, 90);
  else if (name === 'hurt') tone(160, 0.16, 'sawtooth', 0.035, 0, 80);
  else if (name === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, i * 0.13));
  else if (name === 'loss') [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'triangle', 0.055, i * 0.16));
  else if (name === 'turn') tone(440, 0.09, 'sine', 0.04);
}

/* ---------------- potongan HTML ---------------- */
function cardHtml(def, opts = {}) {
  const el = ELEMENTS[def.el];
  const atk = opts.atk ?? def.atk;
  const hp = opts.hp ?? def.hp;
  const hurt = opts.maxHp !== undefined && hp < opts.maxHp;
  const ability = def.ability
    ? `<span class="ability">${ABILITIES[def.ability].label}</span>
       <p class="desc">${ABILITIES[def.ability].text}</p>`
    : `<p class="desc">${el.label} yang setia menjaga senja.</p>`;
  return `
  <button type="button" class="card ${opts.cls ?? ''}" style="--deep:${el.deep};${opts.style ?? ''}"
    ${opts.attrs ?? ''} aria-label="${def.name}, biaya ${def.cost} lentera, serangan ${atk}, nyawa ${hp}${def.ability ? `, kemampuan ${ABILITIES[def.ability].label}` : ''}">
    <span class="cost" title="Biaya lentera">${def.cost}</span>
    <span class="el-badge" title="Elemen ${el.label}">${elementIcon(def.el)}</span>
    <span class="art">${creatureSvg(def.art, def.el)}</span>
    <span class="body">
      <span class="name">${def.name}</span>
      ${ability}
    </span>
    <span class="stats">
      <span class="stat atk" title="Serangan">${atk}</span>
      <span class="stat hp ${hurt ? 'hurt' : ''}" title="Nyawa">${hp}</span>
    </span>
    ${opts.shield ? '<span class="shield-ring" title="Perisai aktif"></span>' : ''}
    ${opts.key ? `<span class="key">${opts.key}</span>` : ''}
  </button>`;
}

function minionHtml(m, ownerIdx) {
  const def = cardById(m.defId);
  const mine = ownerIdx === 0;
  const ready = mine && game.active === 0 && !m.sick && !m.attacked && !busy && game.winner === null;
  const cls = [
    m.sick && mine ? 'sick' : '',
    ready ? 'ready' : '',
    selectedAttacker === m.uid ? 'selected' : '',
    !mine && selectedAttacker !== null ? 'targetable' : '',
  ].join(' ');
  return cardHtml({ ...def, atk: m.atk, hp: m.hp }, {
    cls, shield: m.shield, maxHp: m.maxHp,
    attrs: `data-minion="${m.uid}" data-owner="${ownerIdx}"`,
  });
}

function boardHtml(ownerIdx) {
  const p = game.players[ownerIdx];
  const cells = p.board.map((m) => minionHtml(m, ownerIdx));
  for (let i = p.board.length; i < BOARD_MAX; i++) {
    const playable = ownerIdx === 0 && selectedHand !== null && !busy;
    cells.push(`<div class="slot ${playable ? 'playable' : ''}" ${playable ? `data-slot="${i}" role="button" tabindex="0" aria-label="Mainkan kartu terpilih ke papan"` : ''}>${playable ? 'taruh di sini' : ''}</div>`);
  }
  return `<div class="board" aria-label="Papan ${p.name}">${cells.join('')}</div>`;
}

function heroHtml(idx) {
  const p = game.players[idx];
  const targetable = idx === 1 && selectedAttacker !== null;
  return `
  <button type="button" class="hero ${targetable ? 'targetable' : ''} ${game.active === idx && game.winner === null ? 'active-turn' : ''}"
    data-hero="${idx}" aria-label="${p.name}, nyawa ${p.heroHp}${p.armor ? `, armor ${p.armor}` : ''}${targetable ? '. Klik untuk menyerang.' : ''}">
    ${heroSvg(idx)}
    <span class="hero-hp" title="Nyawa pahlawan">${p.heroHp}</span>
    ${p.armor > 0 ? `<span class="armor" title="Armor">armor ${p.armor}</span>` : ''}
    <span class="hero-name">${p.name}</span>
  </button>`;
}

function topbarHtml() {
  const diffLabel = { mudah: 'Mudah', sedang: 'Sedang', sulit: 'Sulit' }[difficulty];
  return `
  <header class="topbar">
    <div class="brand">Lentera Kartu<small>Duel Penjaga Senja</small></div>
    ${game && screen === 'duel' ? `
      <span class="pill">Giliran ke-<b>${game.turn}</b></span>
      <span class="pill">Skor ronde&nbsp; Kamu <b>${score.player}</b> — <b>${score.ai}</b> Kabut</span>
      <span class="pill">AI <b>${diffLabel}</b></span>` : `
      <span class="pill">Duel kartu 1 lawan 1 melawan AI</span>`}
    <span class="spacer"></span>
    <button type="button" class="icon-btn" data-action="mute" aria-pressed="${muted}">${muted ? 'Suara: mati' : 'Suara: nyala'}</button>
    ${screen === 'duel' ? '<button type="button" class="icon-btn" data-action="menu">Menu</button>' : ''}
  </header>`;
}

function titleHtml() {
  const fan = ['garuda', 'naga', 'merak'].map((id) => cardHtml(cardById(id), { attrs: 'tabindex="-1" aria-hidden="true"' })).join('');
  const diffBtn = (key, label) =>
    `<button type="button" class="diff-btn" data-diff="${key}" aria-pressed="${difficulty === key}">${label}</button>`;
  return `
  ${topbarHtml()}
  <section class="title-screen">
    <div class="title-copy">
      <h1>Lentera<br><span class="accent">Kartu</span></h1>
      <p class="tagline">Senja hampir padam dan Penjaga Kabut datang menagihnya.
        Panggil Garuda, Naga Kecil, dan kawan-kawannya — habisi nyawa lawan
        sebelum lentera terakhirmu mati.</p>
      <div class="howto">
        <div><b>1 · Nyalakan</b>Lentera bertambah tiap giliran (1 sampai 8). Pakai untuk memainkan kartu.</div>
        <div><b>2 · Panggil</b>Maksimal 5 penjaga di papan. Serbu boleh langsung menyerang, Perisai menahan satu hantaman.</div>
        <div><b>3 · Padamkan</b>Serang penjaga lawan atau pahlawannya. Nyawa pahlawan 20 — yang habis duluan kalah.</div>
      </div>
      <div class="diff-row"><span>Tingkat AI:</span>${diffBtn('mudah', 'Mudah')}${diffBtn('sedang', 'Sedang')}${diffBtn('sulit', 'Sulit')}</div>
      <button type="button" class="start-btn" data-action="start">Mulai Duel</button>
      <p class="keys-hint">Keyboard: 1–7 pilih kartu · Enter mainkan · Space akhiri giliran · Esc batal</p>
    </div>
    <div class="title-fan" aria-hidden="true">${fan}</div>
  </section>`;
}

function duelHtml() {
  const me = game.players[0];
  const foe = game.players[1];
  const myTurn = game.active === 0 && !busy && game.winner === null;
  const banner = game.winner !== null ? 'Duel selesai'
    : busy ? 'Penjaga Kabut sedang bergerak…'
    : selectedAttacker !== null ? 'Pilih target seranganmu'
    : selectedHand !== null ? 'Klik slot papan yang menyala untuk memainkan kartu'
    : 'Giliranmu — mainkan kartu atau serang';
  const handCards = me.hand.map((id, i) => {
    const def = cardById(id);
    const affordable = def.cost <= me.mana;
    const rot = (i - (me.hand.length - 1) / 2) * 3.6;
    const lift = Math.abs(i - (me.hand.length - 1) / 2) * 5;
    return cardHtml(def, {
      cls: `${selectedHand === i ? 'selected' : ''} ${!affordable && myTurn ? 'unaffordable' : ''}`,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${i + 1};`,
      attrs: `data-hand="${i}"`,
      key: String(i + 1),
    });
  }).join('');
  const foeBacks = foe.hand.map(() => '<div class="card back" aria-hidden="true"></div>').join('');
  const crystals = Array.from({ length: me.maxMana }, (_, i) =>
    `<span class="crystal ${i < me.mana ? 'full' : ''}"></span>`).join('');
  const logItems = game.log.slice(-16).map((line) =>
    `<li class="${line.startsWith('—') ? 'turn-sep' : ''}">${line}</li>`).join('');
  return `
  ${topbarHtml()}
  <section class="arena">
    <div class="table">
      <div class="side-row">
        ${heroHtml(1)}
        <div style="flex:1;min-width:0">
          <p class="board-label">Penjaga Kabut · tangan ${foe.hand.length} kartu · deck ${foe.deck.length}</p>
          ${boardHtml(1)}
        </div>
        <div>
          <div class="enemy-hand" aria-label="Tangan lawan, ${foe.hand.length} kartu">${foeBacks}</div>
          <p class="deck-count">deck lawan ${foe.deck.length}</p>
        </div>
      </div>
      <div class="midline"><span class="rule"></span><span class="turn-banner">${banner}</span><span class="rule"></span></div>
      <div class="side-row">
        <div style="width:118px;flex:none"></div>
        <div style="flex:1;min-width:0">
          ${boardHtml(0)}
          <p class="board-label">Penjagamu ${readyAttackers(game, 0).length && myTurn ? `· ${readyAttackers(game, 0).length} siap menyerang` : ''}</p>
        </div>
        <div style="width:118px;flex:none"></div>
      </div>
      <div class="bottom-row">
        ${heroHtml(0)}
        <div class="hand" aria-label="Tanganmu, ${me.hand.length} kartu">${handCards || '<p class="hint">Tangan kosong — akhiri giliran untuk menarik kartu.</p>'}</div>
        <div class="controls">
          <div class="mana-box">
            <div class="mana-label">Lentera</div>
            <div class="mana-num">${me.mana} / ${me.maxMana}</div>
            <div class="crystals" aria-hidden="true">${crystals}</div>
          </div>
          <button type="button" class="end-btn" data-action="end" ${myTurn ? '' : 'disabled'}>Akhiri Giliran</button>
          <p class="hint">${hint}</p>
        </div>
      </div>
    </div>
    <aside class="log-panel" aria-label="Catatan duel">
      <h2>Catatan Duel</h2>
      <ul class="log-list" id="log-list">${logItems}</ul>
      <div class="score-box">
        Kartu kamu mainkan: <b>${me.stats.played}</b><br>
        Damage kamu berikan: <b>${me.stats.damageDealt}</b><br>
        Deck tersisa: <b>${me.deck.length}</b> kartu
      </div>
    </aside>
  </section>
  ${game.winner !== null ? endHtml() : ''}`;
}

function endHtml() {
  const me = game.players[0];
  const foe = game.players[1];
  const won = game.winner === 0;
  const draw = game.winner === 'draw';
  const title = draw ? 'SERI' : won ? 'MENANG!' : 'KALAH';
  const story = draw
    ? 'Kedua lentera padam di detik yang sama. Senja menunggu duel berikutnya.'
    : won
      ? 'Kabut mundur, kunang-kunang kembali, dan senja aman semalam lagi. Kerja bagus, Penjaga.'
      : 'Lenteramu padam dan kabut menelan sawah. Tarik napas — fajar selalu memberi kesempatan kedua.';
  return `
  <div class="end-overlay">
    <section class="end-panel ${won ? 'win' : 'loss'}" role="dialog" aria-label="Hasil duel: ${title}">
      <p class="end-kicker">Duel Penjaga Senja selesai</p>
      <h1>${title}</h1>
      <p>${story}</p>
      <div class="end-stats">
        <div><b>${game.turn}</b><span>giliran</span></div>
        <div><b>${me.stats.damageDealt}</b><span>damage kamu</span></div>
        <div><b>${me.stats.played}</b><span>kartu dimainkan</span></div>
        <div><b>${Math.max(0, me.heroHp)}–${Math.max(0, foe.heroHp)}</b><span>nyawa akhir</span></div>
      </div>
      <div class="end-actions">
        <button type="button" class="start-btn" data-action="again" style="font-size:20px;padding:12px 30px">Main Lagi</button>
        <button type="button" class="ghost-btn" data-action="menu">Kembali ke Judul</button>
      </div>
    </section>
  </div>`;
}

function render() {
  app.innerHTML = screen === 'title' ? titleHtml() : duelHtml();
  const logList = document.getElementById('log-list');
  if (logList) logList.scrollTop = logList.scrollHeight;
  if (game && game.log.length) live.textContent = game.log[game.log.length - 1];
}

/* ---------------- efek melayang ---------------- */
function floatOver(selector, text, cls = '') {
  const el = app.querySelector(selector);
  if (!el) return;
  const r = el.getBoundingClientRect();
  const span = document.createElement('span');
  span.className = `float-num ${cls}`;
  span.textContent = text;
  span.style.left = `${r.left + r.width / 2}px`;
  span.style.top = `${r.top + r.height / 3}px`;
  fx.appendChild(span);
  el.classList.add('shake');
  setTimeout(() => span.remove(), 1100);
}

/* ---------------- alur permainan ---------------- */
function startDuel(seed) {
  game = createGame(seed, difficulty);
  screen = 'duel';
  selectedHand = null;
  selectedAttacker = null;
  busy = false;
  hint = 'Klik kartu di tangan, lalu klik slot papan yang menyala.';
  render();
}

function afterAction() {
  if (game.winner !== null) {
    if (game.winner === 0) { score.player += 1; sfx('win'); }
    else if (game.winner === 1) { score.ai += 1; sfx('loss'); }
    selectedHand = null;
    selectedAttacker = null;
  }
  render();
}

function tryPlay(handIdx) {
  const check = canPlay(game, 0, handIdx);
  if (!check.ok) { hint = check.reason; sfx('hurt'); render(); return; }
  const res = playCard(game, 0, handIdx);
  if (res.ok) {
    selectedHand = null;
    hint = `${res.minion.name} turun ke papan.${res.minion.sick ? ' Ia menyerang mulai giliran berikutnya.' : ' Serbu: ia boleh langsung menyerang!'}`;
    sfx('play');
    afterAction();
    floatOver(`[data-minion="${res.minion.uid}"]`, res.minion.name, 'heal');
  }
}

function tryAttack(target) {
  const attackerUid = selectedAttacker;
  const res = attack(game, 0, attackerUid, target);
  if (!res.ok) { hint = res.reason; render(); return; }
  selectedAttacker = null;
  hint = res.dealt > 0 ? `Kena ${res.dealt} damage!` : 'Perisai lawan menahan seranganmu.';
  sfx('attack');
  afterAction();
  floatOver(target.type === 'hero' ? '[data-hero="1"]' : `[data-minion="${target.uid}"]`, `-${res.dealt}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runAiTurn() {
  busy = true;
  selectedHand = null;
  selectedAttacker = null;
  hint = 'Penjaga Kabut bergerak…';
  render();
  await sleep(620);
  for (let guard = 0; guard < 40 && game.winner === null && game.active === 1; guard++) {
    const step = aiStep(game, 1);
    if (step.type === 'play') sfx('play');
    if (step.type === 'attack') sfx('attack');
    render();
    if (step.type === 'attack') {
      floatOver(step.target.type === 'hero' ? '[data-hero="0"]' : `[data-minion="${step.target.uid}"]`, `-${step.dealt}`);
    }
    if (step.type === 'end') break;
    await sleep(680);
  }
  busy = false;
  if (game.winner === null) {
    hint = 'Giliranmu lagi. Lentera terisi penuh.';
    sfx('turn');
  }
  afterAction();
}

app.addEventListener('click', (ev) => {
  const actionEl = ev.target.closest('[data-action]');
  const diffEl = ev.target.closest('[data-diff]');
  if (diffEl) { difficulty = diffEl.dataset.diff; sfx('click'); render(); return; }
  if (actionEl) {
    const a = actionEl.dataset.action;
    if (a === 'mute') { muted = !muted; render(); return; }
    if (a === 'start' || a === 'again') { sfx('play'); startDuel((Date.now() % 1000000000) >>> 0); return; }
    if (a === 'menu') { screen = 'title'; game = null; busy = false; sfx('click'); render(); return; }
    if (a === 'end') {
      if (busy || !game || game.active !== 0 || game.winner !== null) return;
      endTurn(game, 0);
      sfx('turn');
      runAiTurn();
      return;
    }
  }
  if (screen !== 'duel' || busy || !game || game.winner !== null || game.active !== 0) return;

  const slot = ev.target.closest('[data-slot]');
  if (slot && selectedHand !== null) { tryPlay(selectedHand); return; }

  const handEl = ev.target.closest('[data-hand]');
  if (handEl) {
    const idx = Number(handEl.dataset.hand);
    selectedAttacker = null;
    if (selectedHand === idx) { tryPlay(idx); return; } // klik kedua = langsung mainkan
    selectedHand = idx;
    const def = cardById(game.players[0].hand[idx]);
    hint = def.cost > game.players[0].mana
      ? `${def.name} butuh ${def.cost} lentera, kamu punya ${game.players[0].mana}.`
      : `${def.name} terpilih — klik slot papan yang menyala (atau klik kartunya lagi).`;
    sfx('click');
    render();
    return;
  }

  const minionEl = ev.target.closest('[data-minion]');
  if (minionEl) {
    const uid = Number(minionEl.dataset.minion);
    const owner = Number(minionEl.dataset.owner);
    if (owner === 1) {
      if (selectedAttacker !== null) tryAttack({ type: 'minion', uid });
      else { hint = 'Pilih dulu penjagamu yang siap (bingkai hijau), lalu klik target.'; render(); }
      return;
    }
    const m = game.players[0].board.find((x) => x.uid === uid);
    if (!m) return;
    selectedHand = null;
    if (m.sick) hint = `${m.name} baru turun — ia menyerang mulai giliran berikutnya.`;
    else if (m.attacked) hint = `${m.name} sudah menyerang giliran ini.`;
    else {
      selectedAttacker = selectedAttacker === uid ? null : uid;
      hint = selectedAttacker ? `${m.name} siap — klik penjaga atau pahlawan lawan.` : '';
      sfx('click');
    }
    render();
    return;
  }

  const heroEl = ev.target.closest('[data-hero]');
  if (heroEl && Number(heroEl.dataset.hero) === 1 && selectedAttacker !== null) {
    tryAttack({ type: 'hero' });
  }
});

document.addEventListener('keydown', (ev) => {
  if (screen === 'title') {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); startDuel((Date.now() % 1000000000) >>> 0); }
    return;
  }
  if (!game || busy || game.winner !== null || game.active !== 0) return;
  if (ev.key >= '1' && ev.key <= '7') {
    const idx = Number(ev.key) - 1;
    if (idx < game.players[0].hand.length) {
      selectedHand = idx;
      selectedAttacker = null;
      sfx('click');
      render();
    }
  } else if (ev.key === 'Enter') {
    if (selectedHand !== null) { ev.preventDefault(); tryPlay(selectedHand); }
    else if (selectedAttacker !== null) { ev.preventDefault(); tryAttack({ type: 'hero' }); }
  } else if (ev.key === ' ') {
    if (ev.target === document.body) {
      ev.preventDefault();
      endTurn(game, 0);
      runAiTurn();
    }
  } else if (ev.key === 'Escape') {
    selectedHand = null;
    selectedAttacker = null;
    hint = '';
    render();
  }
});

/* ---------------- mode screenshot deterministik ---------------- */
function buildShotState(kind, seed) {
  const g = createGame(seed, 'sedang');
  const me = g.players[0];
  const foe = g.players[1];
  g.turn = 6;
  g.active = 0;
  me.turnsTaken = 6; foe.turnsTaken = 6;
  me.heroHp = 14; me.armor = 3; me.mana = 5; me.maxMana = 7;
  foe.heroHp = 11; foe.armor = 0; foe.mana = 2; foe.maxMana = 7;
  me.hand = ['rusa', 'naga', 'katak', 'burung', 'merak'];
  foe.hand = ['banteng', 'ular', 'kupu', 'garuda'];
  me.deck = me.deck.slice(0, 13);
  foe.deck = foe.deck.slice(0, 12);
  me.board = []; foe.board = [];
  spawnMinion(g, 0, 'banteng');
  const penyu = spawnMinion(g, 0, 'penyu', { hp: 4 });
  penyu.shield = true;
  spawnMinion(g, 0, 'kupu');
  spawnMinion(g, 1, 'harimau', { hp: 3 });
  spawnMinion(g, 1, 'ular');
  spawnMinion(g, 1, 'kepiting', { hp: 5 });
  me.stats = { played: 9, damageDealt: 17, minionsLost: 4 };
  foe.stats = { played: 8, damageDealt: 15, minionsLost: 5 };
  g.log = [
    '— Giliranmu —',
    'Penjaga Senja memainkan Banteng Api (5/4).',
    'Banteng Api menghantam Penjaga Kabut sebesar 5.',
    'Penjaga Kabut memainkan Harimau Senja (6/4).',
    'Harimau Senja menyerang Penyu Karang, perisainya menahan.',
    '— Giliranmu —',
    'Penyu Karang bertahan. Lentera 5/7 — Naga Kecil siap turun!',
  ];
  if (kind === 'win') {
    foe.heroHp = 0;
    g.winner = 0;
    g.turn = 9;
    me.heroHp = 9;
    me.stats = { played: 14, damageDealt: 26, minionsLost: 6 };
    pushLog(g, 'Naga Kecil menghantam Penjaga Kabut sebesar 5.');
    pushLog(g, 'Penjaga Senja memenangkan duel!');
  }
  if (kind === 'loss') {
    me.heroHp = 0;
    g.winner = 1;
    g.turn = 10;
    foe.heroHp = 6;
    me.stats = { played: 13, damageDealt: 19, minionsLost: 9 };
    pushLog(g, 'Harimau Senja menghantam Penjaga Senja sebesar 6.');
    pushLog(g, 'Penjaga Kabut memenangkan duel!');
  }
  return g;
}

if (shot) {
  document.body.classList.add('shot');
  if (shot === 'title') {
    screen = 'title';
    difficulty = 'sedang';
    render();
  } else {
    game = buildShotState(shot, shotSeed);
    screen = 'duel';
    selectedHand = shot === 'play' ? 1 : null; // Naga Kecil terangkat
    hint = shot === 'play' ? 'Naga Kecil terpilih — klik slot papan yang menyala.' : '';
    render();
  }
} else {
  render();
}

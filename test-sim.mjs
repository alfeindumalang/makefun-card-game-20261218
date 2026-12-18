// Uji headless mesin Lentera Kartu: duel AI-vs-AI di banyak seed dan tingkat.
// Membuktikan: duel selalu selesai, kedua sisi bisa menang, dan invarian aturan
// (papan <= 5, tangan <= 7, lentera tidak negatif, nyawa <= 20, tidak ada
// minion mati tertinggal di papan) tidak pernah dilanggar di tengah jalan.
//
//   node test-sim.mjs

import { aiStep, assertInvariants, createGame } from './game/src/engine.js';

let failures = 0;
const tally = { 0: 0, 1: 0, draw: 0 };
const turns = [];

function simulate(seed, difficulty) {
  const state = createGame(seed, difficulty);
  let guard = 0;
  while (state.winner === null && guard < 4000) {
    guard += 1;
    aiStep(state, state.active);
    const problems = assertInvariants(state);
    if (problems.length > 0) {
      failures += 1;
      console.error(`seed ${seed} ${difficulty}: invarian dilanggar: ${problems.join('; ')}`);
      return null;
    }
  }
  if (state.winner === null) {
    failures += 1;
    console.error(`seed ${seed} ${difficulty}: duel tidak selesai dalam ${guard} langkah`);
    return null;
  }
  return state;
}

for (const difficulty of ['mudah', 'sedang', 'sulit']) {
  const wins = { 0: 0, 1: 0, draw: 0 };
  for (let seed = 1; seed <= 60; seed++) {
    const end = simulate(seed * 7919, difficulty);
    if (!end) continue;
    wins[end.winner] += 1;
    tally[end.winner] += 1;
    turns.push(end.turn);
  }
  console.log(
    `${difficulty.padEnd(7)} 60 duel: Penjaga Senja menang ${wins[0]}, ` +
    `Penjaga Kabut menang ${wins[1]}, seri ${wins.draw}`,
  );
  if (wins[0] === 0 || wins[1] === 0) {
    failures += 1;
    console.error(`  !! di tingkat ${difficulty} salah satu sisi tidak pernah menang`);
  }
}

// Determinisme: seed yang sama harus menghasilkan akhir yang persis sama.
function fingerprint(seed) {
  const end = simulate(seed, 'sedang');
  return JSON.stringify({
    winner: end.winner, turn: end.turn,
    hp: end.players.map((p) => p.heroHp),
    stats: end.players.map((p) => p.stats),
    logTail: end.log.slice(-3),
  });
}
const a = fingerprint(424242);
const b = fingerprint(424242);
if (a !== b) {
  failures += 1;
  console.error('determinisme gagal: seed sama, hasil berbeda');
} else {
  console.log('determinisme: seed 424242 dua run identik');
}

const avgTurns = (turns.reduce((s, t) => s + t, 0) / turns.length).toFixed(1);
console.log(
  `total ${turns.length} duel selesai, rata-rata ${avgTurns} giliran, ` +
  `menang Senja ${tally[0]} / Kabut ${tally[1]} / seri ${tally.draw}`,
);

if (failures > 0) {
  console.error(`GAGAL: ${failures} masalah`);
  process.exit(1);
}
console.log('SEMUA UJI LULUS');

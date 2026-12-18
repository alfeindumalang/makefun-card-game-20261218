// Lentera Kartu — entri make.fun "Make the best card game" (Node 22+, stdlib saja).
//
// Gamenya sendiri adalah folder game/ di samping file ini: HTML/CSS/ES-module polos
// yang jalan offline di browser, tanpa library dan tanpa satu pun request jaringan.
// Tugas program ini cuma menyerahkan entri: menyalin game/ dan screenshots/ ke
// folder keluaran grader (/output, atau MAKEFUN_OUTPUT_DIR saat dijalankan lokal),
// lalu menulis dossier.json — ringkasan yang dibaca juri — memakai library vendor
// make.fun di vendor/makefun-game.ts.
//
// Jalankan lokal:
//   node serve.ts                                  (main di http://localhost:8080)
//   MAKEFUN_OUTPUT_DIR=out node main.ts            (hasilkan out/dossier.json)
//
// Dua run dari sumber yang sama menghasilkan byte yang sama: tidak ada timestamp,
// tidak ada urutan acak — salinan file dan dossier murni fungsi dari isi repo.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas dari scorer make.fun. Hanya text_max_bytes yang membentuk isi dossier;
// sisanya membuat program ini menolak entri yang juga akan ditolak scorer
// (screenshot lebih dari 4 atau di atas 256 KiB, game/ di atas 993 entri atau
// 48 MiB, path di bawah game/ di atas 1000 byte).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json tertulis di ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier berhenti di penolakan pertama; untuk perbaikan lokal lebih
  // berguna melihat semua pelanggaran batas sekaligus.
  console.error(`main.ts: dossier.json TIDAK tertulis — ${err.message}`);
  for (const line of localCapProblems(out, caps)) console.error(`  ${line}`);
  process.exitCode = 1;
}

// Pemeriksaan batas versi ringkas: hitung entri + byte game/, dan screenshot.
function localCapProblems(dir: string, c: DossierCaps): string[] {
  const problems: string[] = [];
  let entries = 0;
  let bytes = 0;
  const walk = (abs: string, rel: string) => {
    for (const name of readdirSync(abs).sort()) {
      const childAbs = join(abs, name);
      const childRel = rel === '' ? name : `${rel}/${name}`;
      entries += 1;
      if (Buffer.byteLength(childRel) > (c.game_path_max_bytes ?? 1000)) {
        problems.push(`game/${childRel}: path ${Buffer.byteLength(childRel)} byte (maks ${c.game_path_max_bytes})`);
      }
      const st = statSync(childAbs);
      if (st.isDirectory()) walk(childAbs, childRel);
      else bytes += st.size;
    }
  };
  const gameDir = join(dir, 'game');
  if (existsSync(gameDir)) walk(gameDir, '');
  else problems.push('game/ tidak ada');
  if (entries > (c.game_max_files ?? Infinity)) {
    problems.push(`game/ punya ${entries} entri (maks ${c.game_max_files})`);
  }
  if (bytes > (c.game_max_bytes ?? Infinity)) {
    problems.push(`game/ total ${bytes} byte (maks ${c.game_max_bytes})`);
  }
  if (!existsSync(join(gameDir, 'index.html'))) problems.push('game/index.html tidak ada');

  const shotsDir = join(dir, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort()
    : [];
  if (shots.length === 0) problems.push('screenshots/ kosong');
  if (shots.length > (c.screenshots?.max ?? 4)) {
    problems.push(`screenshots/ punya ${shots.length} file (maks ${c.screenshots?.max}): ${shots.join(', ')}`);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > (c.screenshots?.max_bytes ?? 262144)) {
      problems.push(`screenshots/${name}: ${size} byte (maks ${c.screenshots?.max_bytes})`);
    }
  }
  return problems;
}

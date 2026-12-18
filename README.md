# makefun-card-game-20261218

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/alfeindumalang/makefun-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/alfeindumalang/makefun-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

## Lentera Kartu — Duel Penjaga Senja

Game kartu duel 1 lawan 1 melawan AI, berlatar meja senja Nusantara. Kamu adalah
**Penjaga Senja**; di seberang meja, **Penjaga Kabut** datang memadamkan lentera
terakhir. Panggil Garuda Muda, Naga Kecil, Banteng Api, dan kawan-kawannya —
habisi 20 nyawa pahlawan lawan sebelum lenteramu padam.

### Cara main

- **Lentera** adalah mata uangmu: mulai 1, naik 1 tiap giliran, maksimal 8, dan
  terisi penuh di awal giliranmu.
- Klik kartu di tangan, lalu klik slot papan yang menyala untuk memainkannya
  (papan maksimal 5 penjaga per sisi). Klik penjagamu yang berbingkai hijau,
  lalu klik penjaga atau pahlawan lawan untuk menyerang.
- Penjaga yang baru turun menunggu satu giliran sebelum menyerang — kecuali
  yang berkemampuan **Serbu**.
- Tujuh kemampuan kartu: **Serbu** (langsung menyerang), **Perisai** (menahan
  damage pertama), **Ledak** (2 damage ke pahlawan lawan saat mati), **Sedot**
  (memulihkan pahlawanmu saat menyerang), **Racun** (minion yang dilukai
  langsung mati), **Panggil** (memanggil Kunang Penjaga 1/1), dan **Benteng**
  (+3 armor pahlawan).
- Empat elemen — Api, Air, Daun, Petir — mewarnai 18 kartu unik dalam deck
  24 kartu. Deck habis berarti damage kelelahan yang terus membesar.
- AI tiga tingkat (Mudah / Sedang / Sulit) dengan heuristik trade efisien dan
  pengecekan lethal: kalau serangan siapnya cukup menghabisi pahlawanmu,
  semua penjaganya menerjang wajah.
- Keyboard: `1`–`7` pilih kartu, `Enter` mainkan/serang pahlawan, `Space`
  akhiri giliran, `Esc` batal. Suara synth WebAudio bisa dimatikan dari bilah atas.

Mesin duel (`game/src/engine.js`) murni tanpa DOM dan seluruh keacakan berasal
dari RNG seeded (mulberry32), jadi satu seed selalu menghasilkan duel yang
sama. `node test-sim.mjs` memainkan duel AI-vs-AI di banyak seed untuk
membuktikan kedua sisi bisa menang dan tidak ada aturan yang dilanggar.
Ilustrasi semua kartu digambar SVG inline — tanpa gambar eksternal, tanpa
network, font dibundel di repo.

## Run it

Butuh Node 22+ (stdlib saja, tanpa install apa pun):

```sh
node serve.ts
# buka http://localhost:8080
```

Mode screenshot deterministik: `http://localhost:8080/?shot=play&seed=7`
(juga `shot=title`, `shot=win`, `shot=loss`).

Untuk menghasilkan dossier entri seperti grader:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=41dv6w2c&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>

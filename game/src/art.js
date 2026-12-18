// Ilustrasi kartu: makhluk geometris lucu digambar SVG inline per jenis,
// diwarnai menurut elemen kartu. Tanpa gambar eksternal, tanpa emoji.

import { ELEMENTS } from './engine.js';

function eyes(x, y, gap, r = 3.2) {
  return `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="#241a2e"/>
          <circle cx="${x + gap}" cy="${y}" r="${r}" fill="#241a2e"/>
          <circle cx="${x - gap + 1.2}" cy="${y - 1.2}" r="${r * 0.38}" fill="#fff"/>
          <circle cx="${x + gap + 1.2}" cy="${y - 1.2}" r="${r * 0.38}" fill="#fff"/>`;
}
function smile(x, y, w = 9) {
  return `<path d="M ${x - w} ${y} Q ${x} ${y + w * 0.8} ${x + w} ${y}" fill="none" stroke="#241a2e" stroke-width="2.4" stroke-linecap="round"/>`;
}
function cheeks(x, y, gap) {
  return `<circle cx="${x - gap}" cy="${y}" r="4.5" fill="#ff9d9d" opacity="0.55"/>
          <circle cx="${x + gap}" cy="${y}" r="4.5" fill="#ff9d9d" opacity="0.55"/>`;
}

// Setiap makhluk digambar di kanvas 120x92. c = warna elemen, d = warna gelap, g = glow.
const CREATURES = {
  firefly: (c, d, g) => `
    <ellipse cx="38" cy="34" rx="20" ry="10" fill="#ffffff" opacity="0.5" transform="rotate(-28 38 34)"/>
    <ellipse cx="82" cy="34" rx="20" ry="10" fill="#ffffff" opacity="0.5" transform="rotate(28 82 34)"/>
    <ellipse cx="60" cy="56" rx="19" ry="24" fill="${c}"/>
    <ellipse cx="60" cy="66" rx="12" ry="14" fill="${g}"/>
    <circle cx="60" cy="34" r="14" fill="${d}"/>
    <path d="M52 22 Q44 10 36 12 M68 22 Q76 10 84 12" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="12" r="4" fill="${g}"/><circle cx="84" cy="12" r="4" fill="${g}"/>
    ${eyes(60, 34, 6)}${smile(60, 41, 5)}`,
  frog: (c, d, g) => `
    <ellipse cx="60" cy="60" rx="32" ry="24" fill="${c}"/>
    <ellipse cx="60" cy="68" rx="20" ry="14" fill="${g}"/>
    <circle cx="42" cy="36" r="11" fill="${c}"/><circle cx="78" cy="36" r="11" fill="${c}"/>
    <circle cx="42" cy="36" r="7" fill="#fff"/><circle cx="78" cy="36" r="7" fill="#fff"/>
    <circle cx="42" cy="37" r="3.6" fill="#241a2e"/><circle cx="78" cy="37" r="3.6" fill="#241a2e"/>
    ${smile(60, 56, 13)}${cheeks(60, 60, 24)}
    <ellipse cx="30" cy="80" rx="12" ry="6" fill="${d}"/><ellipse cx="90" cy="80" rx="12" ry="6" fill="${d}"/>`,
  butterfly: (c, d, g) => `
    <ellipse cx="34" cy="36" rx="24" ry="17" fill="${c}" transform="rotate(-24 34 36)"/>
    <ellipse cx="86" cy="36" rx="24" ry="17" fill="${c}" transform="rotate(24 86 36)"/>
    <ellipse cx="38" cy="64" rx="18" ry="13" fill="${d}" opacity="0.75" transform="rotate(20 38 64)"/>
    <ellipse cx="82" cy="64" rx="18" ry="13" fill="${d}" opacity="0.75" transform="rotate(-20 82 64)"/>
    <circle cx="34" cy="36" r="6" fill="${g}"/><circle cx="86" cy="36" r="6" fill="${g}"/>
    <ellipse cx="60" cy="52" rx="8" ry="24" fill="#3a2a4a"/>
    <circle cx="60" cy="28" r="10" fill="#3a2a4a"/>
    <path d="M55 20 Q46 8 38 10 M65 20 Q74 8 82 10" stroke="#3a2a4a" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${eyes(60, 28, 4.5, 2.6)}`,
  fish: (c, d, g) => `
    <path d="M84 46 L108 28 L104 46 L108 64 Z" fill="${d}"/>
    <ellipse cx="54" cy="46" rx="36" ry="24" fill="${c}"/>
    <path d="M46 26 Q58 12 72 22 Q58 26 52 34 Z" fill="${g}"/>
    <path d="M30 46 Q40 34 40 46 Q40 58 30 46" fill="${d}" opacity="0.6"/>
    <path d="M52 46 Q62 34 62 46 Q62 58 52 46" fill="${d}" opacity="0.45"/>
    <circle cx="34" cy="42" r="5" fill="#fff"/><circle cx="34" cy="42" r="2.8" fill="#241a2e"/>
    <path d="M20 52 Q26 56 32 52" stroke="#241a2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="24" r="4" fill="#fff" opacity="0.7"/><circle cx="16" cy="34" r="3" fill="#fff" opacity="0.6"/>`,
  turtle: (c, d, g) => `
    <ellipse cx="34" cy="74" rx="11" ry="7" fill="${g}"/><ellipse cx="86" cy="74" rx="11" ry="7" fill="${g}"/>
    <path d="M22 72 Q22 34 60 32 Q98 34 98 72 Z" fill="${c}"/>
    <path d="M38 44 L60 38 L82 44 L88 62 L60 70 L32 62 Z" fill="${d}" opacity="0.55"/>
    <circle cx="60" cy="54" r="10" fill="${g}" opacity="0.8"/>
    <circle cx="60" cy="26" r="13" fill="${g}"/>
    ${eyes(60, 25, 5.5)}${smile(60, 31, 5)}${cheeks(60, 30, 11)}`,
  scarecrow: (c, d, g) => `
    <rect x="57" y="44" width="6" height="40" rx="3" fill="#7a5230"/>
    <rect x="24" y="52" width="72" height="6" rx="3" fill="#7a5230" transform="rotate(-4 60 55)"/>
    <path d="M40 84 L46 50 L74 50 L80 84 L66 78 L60 86 L54 78 Z" fill="${c}"/>
    <circle cx="60" cy="38" r="16" fill="${g}"/>
    <path d="M34 32 L86 32 L72 18 L48 18 Z" fill="${d}"/>
    <rect x="46" y="14" width="28" height="8" rx="3" fill="${d}"/>
    ${eyes(60, 38, 6)}${smile(60, 45, 6)}${cheeks(60, 44, 12)}
    <path d="M26 56 l-6 8 M94 50 l6 8" stroke="#e8c96a" stroke-width="3.4" stroke-linecap="round"/>`,
  deer: (c, d, g) => `
    <path d="M44 26 Q34 8 24 10 M44 26 Q40 12 32 8 M76 26 Q86 8 96 10 M76 26 Q80 12 88 8" stroke="#8a5a33" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="60" cy="68" rx="26" ry="18" fill="${c}"/>
    <circle cx="50" cy="64" r="4" fill="${g}"/><circle cx="70" cy="72" r="4" fill="${g}"/><circle cx="62" cy="60" r="3" fill="${g}"/>
    <ellipse cx="60" cy="42" rx="19" ry="21" fill="${c}"/>
    <ellipse cx="60" cy="54" rx="11" ry="9" fill="${g}"/>
    <ellipse cx="38" cy="38" rx="9" ry="5" fill="${d}" transform="rotate(-30 38 38)"/>
    <ellipse cx="82" cy="38" rx="9" ry="5" fill="${d}" transform="rotate(30 82 38)"/>
    ${eyes(60, 40, 8)}<ellipse cx="60" cy="51" rx="4.5" ry="3.4" fill="#241a2e"/>${cheeks(60, 48, 14)}`,
  snake: (c, d, g) => `
    <path d="M24 78 Q24 58 48 60 Q78 62 76 46 Q74 30 56 32" fill="none" stroke="${c}" stroke-width="17" stroke-linecap="round"/>
    <path d="M24 78 Q24 58 48 60 Q78 62 76 46" fill="none" stroke="${d}" stroke-width="17" stroke-linecap="round" stroke-dasharray="4 16" opacity="0.5"/>
    <ellipse cx="54" cy="30" rx="17" ry="14" fill="${c}"/>
    <path d="M40 36 L28 40 M28 40 l-6 -4 M28 40 l-7 3" stroke="#e85d75" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${eyes(52, 27, 7)}${cheeks(54, 34, 12)}`,
  owl: (c, d, g) => `
    <ellipse cx="60" cy="54" rx="27" ry="31" fill="${c}"/>
    <path d="M38 30 L34 14 L50 24 M82 30 L86 14 L70 24" fill="${d}"/>
    <ellipse cx="60" cy="66" rx="16" ry="18" fill="${g}"/>
    <path d="M48 60 q6 5 12 0 q6 5 12 0 M50 70 q5 5 10 0 q5 5 10 0" stroke="${d}" stroke-width="2.4" fill="none" opacity="0.6"/>
    <circle cx="49" cy="40" r="10" fill="#fff"/><circle cx="71" cy="40" r="10" fill="#fff"/>
    <circle cx="49" cy="40" r="4.6" fill="#241a2e"/><circle cx="71" cy="40" r="4.6" fill="#241a2e"/>
    <path d="M55 50 L65 50 L60 57 Z" fill="#f2a541"/>
    <ellipse cx="34" cy="56" rx="7" ry="16" fill="${d}" transform="rotate(14 34 56)"/>
    <ellipse cx="86" cy="56" rx="7" ry="16" fill="${d}" transform="rotate(-14 86 56)"/>`,
  bull: (c, d, g) => `
    <path d="M36 30 Q18 26 16 10 Q30 12 40 20 M84 30 Q102 26 104 10 Q90 12 80 20" fill="${g}"/>
    <ellipse cx="60" cy="54" rx="30" ry="28" fill="${c}"/>
    <ellipse cx="60" cy="70" rx="18" ry="13" fill="${g}"/>
    <circle cx="52" cy="70" r="3.4" fill="${d}"/><circle cx="68" cy="70" r="3.4" fill="${d}"/>
    <path d="M48 30 Q60 20 72 30 L68 40 Q60 34 52 40 Z" fill="${d}"/>
    ${eyes(60, 50, 11, 3.8)}
    <path d="M28 44 q-8 4 -6 12 M92 44 q8 4 6 12" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  crab: (c, d, g) => `
    <circle cx="22" cy="34" r="14" fill="${c}"/><circle cx="98" cy="34" r="14" fill="${c}"/>
    <path d="M22 34 L10 24 M98 34 L110 24" stroke="${d}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="60" cy="58" rx="32" ry="22" fill="${c}"/>
    <path d="M34 50 Q60 38 86 50" stroke="${d}" stroke-width="4" fill="none" opacity="0.6"/>
    <path d="M48 40 L46 28 M72 40 L74 28" stroke="${d}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="46" cy="25" r="7" fill="#fff"/><circle cx="74" cy="25" r="7" fill="#fff"/>
    <circle cx="46" cy="25" r="3.4" fill="#241a2e"/><circle cx="74" cy="25" r="3.4" fill="#241a2e"/>
    ${smile(60, 58, 9)}${cheeks(60, 60, 20)}
    <path d="M32 76 l-12 8 M88 76 l12 8 M40 80 l-8 8 M80 80 l8 8" stroke="${d}" stroke-width="4.4" stroke-linecap="round"/>`,
  monkey: (c, d, g) => `
    <circle cx="30" cy="42" r="12" fill="${c}"/><circle cx="90" cy="42" r="12" fill="${c}"/>
    <circle cx="30" cy="42" r="6" fill="${g}"/><circle cx="90" cy="42" r="6" fill="${g}"/>
    <circle cx="60" cy="48" r="29" fill="${c}"/>
    <ellipse cx="60" cy="56" rx="20" ry="17" fill="${g}"/>
    <path d="M46 26 Q60 14 74 26 Q66 20 60 26 Q54 20 46 26" fill="${d}"/>
    ${eyes(60, 44, 9, 3.8)}${smile(60, 58, 8)}${cheeks(60, 56, 17)}
    <path d="M88 76 Q106 70 102 52" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  dragon: (c, d, g) => `
    <path d="M34 44 Q10 30 14 12 Q32 18 42 32 M86 44 Q110 30 106 12 Q88 18 78 32" fill="${g}" opacity="0.9"/>
    <ellipse cx="60" cy="62" rx="24" ry="22" fill="${c}"/>
    <ellipse cx="60" cy="68" rx="13" ry="15" fill="${g}"/>
    <circle cx="60" cy="38" r="20" fill="${c}"/>
    <path d="M46 24 L40 10 L54 18 M74 24 L80 10 L66 18" fill="${g}"/>
    <ellipse cx="60" cy="46" rx="12" ry="9" fill="${g}"/>
    <circle cx="55" cy="44" r="2.4" fill="${d}"/><circle cx="65" cy="44" r="2.4" fill="${d}"/>
    ${eyes(60, 34, 9, 3.8)}
    <path d="M52 52 l3 5 l3 -5 M62 52 l3 5 l3 -5" fill="#fff"/>`,
  tiger: (c, d, g) => `
    <circle cx="36" cy="28" r="11" fill="${c}"/><circle cx="84" cy="28" r="11" fill="${c}"/>
    <circle cx="36" cy="28" r="5.5" fill="${g}"/><circle cx="84" cy="28" r="5.5" fill="${g}"/>
    <circle cx="60" cy="50" r="31" fill="${c}"/>
    <ellipse cx="60" cy="64" rx="17" ry="13" fill="#fff4e0"/>
    <path d="M60 20 v10 M44 24 l5 9 M76 24 l-5 9 M32 48 h11 M88 48 h-11" stroke="${d}" stroke-width="4.4" stroke-linecap="round"/>
    ${eyes(60, 46, 11, 3.8)}
    <path d="M55 60 h10 l-5 6 Z" fill="#e85d75"/>${smile(60, 68, 7)}`,
  croc: (c, d, g) => `
    <path d="M14 66 Q40 50 74 54 L104 60 Q108 70 96 72 L30 76 Q14 76 14 66" fill="${c}"/>
    <path d="M30 58 l5 -8 l5 8 M48 54 l5 -8 l5 8 M66 54 l5 -8 l5 8" fill="${d}"/>
    <circle cx="84" cy="48" r="9" fill="${c}"/><circle cx="100" cy="52" r="8" fill="${c}"/>
    <circle cx="84" cy="47" r="4.6" fill="#fff"/><circle cx="100" cy="51" r="4.2" fill="#fff"/>
    <circle cx="84" cy="47" r="2.4" fill="#241a2e"/><circle cx="100" cy="51" r="2.2" fill="#241a2e"/>
    <path d="M76 70 l4 6 l4 -6 M88 70 l4 6 l4 -6" fill="#fff"/>
    <ellipse cx="52" cy="68" rx="22" ry="6" fill="${g}" opacity="0.7"/>`,
  bird: (c, d, g) => `
    <path d="M38 52 Q8 44 8 18 Q30 24 44 40 M82 52 Q112 44 112 18 Q90 24 76 40" fill="${d}"/>
    <ellipse cx="60" cy="58" rx="22" ry="26" fill="${c}"/>
    <ellipse cx="60" cy="66" rx="12" ry="16" fill="${g}"/>
    <circle cx="60" cy="34" r="17" fill="${c}"/>
    <path d="M48 22 Q60 6 72 22 Q64 16 60 22 Q56 16 48 22" fill="${g}"/>
    <path d="M52 40 L68 40 L60 50 Z" fill="#f2a541"/>
    ${eyes(60, 33, 8, 3.6)}
    <path d="M48 84 l-4 6 M60 86 v6 M72 84 l4 6" stroke="${g}" stroke-width="4" stroke-linecap="round"/>`,
  rhino: (c, d, g) => `
    <circle cx="34" cy="34" r="10" fill="${c}"/><circle cx="86" cy="34" r="10" fill="${c}"/>
    <ellipse cx="60" cy="56" rx="31" ry="28" fill="${c}"/>
    <path d="M60 34 L52 58 L68 58 Z" fill="${g}"/>
    <path d="M60 58 L55 70 L65 70 Z" fill="#fff4e0"/>
    <ellipse cx="60" cy="74" rx="16" ry="9" fill="${d}" opacity="0.35"/>
    ${eyes(60, 48, 15, 3.6)}${cheeks(60, 62, 22)}`,
  peacock: (c, d, g) => `
    <path d="M60 58 L18 16 M60 58 L38 8 M60 58 L60 6 M60 58 L82 8 M60 58 L102 16" stroke="${d}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="18" cy="16" r="9" fill="${c}"/><circle cx="38" cy="9" r="9" fill="${c}"/>
    <circle cx="60" cy="7" r="9" fill="${c}"/><circle cx="82" cy="9" r="9" fill="${c}"/>
    <circle cx="102" cy="16" r="9" fill="${c}"/>
    <circle cx="18" cy="16" r="4" fill="${g}"/><circle cx="38" cy="9" r="4" fill="${g}"/>
    <circle cx="60" cy="7" r="4" fill="${g}"/><circle cx="82" cy="9" r="4" fill="${g}"/>
    <circle cx="102" cy="16" r="4" fill="${g}"/>
    <ellipse cx="60" cy="64" rx="19" ry="22" fill="${c}"/>
    <circle cx="60" cy="42" r="14" fill="${c}"/>
    <path d="M52 30 l-4 -8 M60 28 v-9 M68 30 l4 -8" stroke="${g}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M54 47 L66 47 L60 54 Z" fill="#f2a541"/>
    ${eyes(60, 41, 6.5, 3)}`,
};

export function creatureSvg(art, el, cls = '') {
  const e = ELEMENTS[el] ?? ELEMENTS.daun;
  const draw = CREATURES[art] ?? CREATURES.firefly;
  return `<svg class="creature ${cls}" viewBox="0 0 120 92" role="img" aria-hidden="true" focusable="false">
    <defs><radialGradient id="sky-${art}-${el}" cx="50%" cy="34%" r="80%">
      <stop offset="0%" stop-color="${e.glow}"/><stop offset="62%" stop-color="${e.color}"/>
      <stop offset="100%" stop-color="${e.deep}"/></radialGradient></defs>
    <rect x="0" y="0" width="120" height="92" fill="url(#sky-${art}-${el})"/>
    <circle cx="98" cy="16" r="9" fill="#fff7d6" opacity="0.9"/>
    <path d="M0 78 Q30 64 60 76 Q90 88 120 74 L120 92 L0 92 Z" fill="${e.deep}" opacity="0.45"/>
    ${draw(e.color, e.deep, e.glow)}
  </svg>`;
}

export function elementIcon(el) {
  const paths = {
    api: 'M12 2 Q15 8 19 11 Q22 15 19 19 Q16 22 12 22 Q8 22 5 19 Q2 15 6 10 Q8 7 9 4 Q11 7 12 8 Q11 5 12 2 Z',
    air: 'M12 2 Q18 10 19 15 Q19 21 12 21 Q5 21 5 15 Q6 10 12 2 Z',
    daun: 'M20 4 Q8 4 5 12 Q3 19 6 20 Q14 21 18 14 Q21 8 20 4 Z M6 20 Q10 12 17 7',
    petir: 'M13 2 L5 13 L11 13 L9 22 L19 10 L13 10 Z',
  };
  const e = ELEMENTS[el] ?? ELEMENTS.daun;
  return `<svg class="el-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[el] ?? paths.daun}" fill="${e.color}" stroke="${e.deep}" stroke-width="1.2"/></svg>`;
}

// Potret pahlawan: penjaga lentera (pemain) vs penjaga kabut (lawan).
export function heroSvg(side) {
  if (side === 0) {
    return `<svg viewBox="0 0 120 120" class="hero-art" aria-hidden="true">
      <circle cx="60" cy="60" r="58" fill="#3b2a63"/>
      <circle cx="60" cy="60" r="58" fill="none" stroke="#ffc46b" stroke-width="3"/>
      <path d="M28 108 Q34 78 60 76 Q86 78 92 108 Z" fill="#7a4a9e"/>
      <circle cx="60" cy="52" r="24" fill="#f2c49b"/>
      <path d="M34 48 Q38 24 60 24 Q82 24 86 48 Q74 36 60 38 Q46 36 34 48" fill="#3a2a4a"/>
      <path d="M40 30 Q60 14 80 30 L74 38 Q60 28 46 38 Z" fill="#c94f6d"/>
      ${eyes(60, 52, 9, 3.6)}${smile(60, 61, 7)}${cheeks(60, 59, 15)}
      <rect x="88" y="66" width="18" height="24" rx="4" fill="#5a3a1a"/>
      <rect x="91" y="70" width="12" height="16" rx="3" fill="#ffd23f"/>
      <path d="M97 66 v-6 M92 60 h10" stroke="#5a3a1a" stroke-width="3.4" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 120 120" class="hero-art" aria-hidden="true">
    <circle cx="60" cy="60" r="58" fill="#232038"/>
    <circle cx="60" cy="60" r="58" fill="none" stroke="#8fa3c7" stroke-width="3"/>
    <path d="M26 110 Q30 74 60 72 Q90 74 94 110 Z" fill="#39406b"/>
    <circle cx="60" cy="52" r="24" fill="#c9d4e8"/>
    <path d="M32 56 Q30 22 60 20 Q90 22 88 56 Q84 34 60 34 Q36 34 32 56" fill="#2c3358"/>
    <path d="M38 30 Q60 12 82 30 L76 40 Q60 28 44 40 Z" fill="#54628f"/>
    ${eyes(60, 52, 9, 3.6)}
    <path d="M52 64 Q60 60 68 64" stroke="#241a2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="26" cy="92" rx="20" ry="9" fill="#aebadb" opacity="0.5"/>
    <ellipse cx="94" cy="98" rx="22" ry="10" fill="#aebadb" opacity="0.45"/>
    <rect x="12" y="62" width="17" height="23" rx="4" fill="#2c3358"/>
    <rect x="15" y="66" width="11" height="15" rx="3" fill="#a8e6ff"/>
  </svg>`;
}

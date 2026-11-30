// Petits outils pour dessiner en pixel art avec des <rect> SVG.

// Générateur pseudo-aléatoire déterministe : le dessin est identique à chaque build.
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const rect = (x, y, w, h, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}"${fill ? ` fill="${fill}"` : ''}${extra}/>`;

export const r = rect;

// Dessine un sprite à partir de lignes de texte. "." = transparent.
// palette : { 'a': '#ff00aa', ... }
export function sprite(rows, palette, ox = 0, oy = 0, s = 1) {
  let out = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      if (c === '.' || c === ' ' || !palette[c]) { x++; continue; }
      let w = 1;
      while (row[x + w] === c) w++;
      out += rect(ox + x * s, oy + y * s, w * s, s, palette[c]);
      x += w;
    }
  });
  return out;
}

// Disque plein (cercle pixelisé)
export function disc(cx, cy, radius, fill) {
  let out = '';
  for (let y = -radius; y <= radius; y++) {
    const half = Math.floor(Math.sqrt(radius * radius - y * y) + 0.35);
    out += rect(cx - half, cy + y, half * 2 + 1, 1, fill);
  }
  return out;
}

// Ligne pixelisée (Bresenham), épaisseur t
export function line(x0, y0, x1, y1, fill, t = 1) {
  let out = '';
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    out += rect(x0, y0, t, t, fill);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
  return out;
}

// Police pixel 3x5
const FONT = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..#', '..#', '..#', '#.#', '.#.'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['.#.', '#.#', '#.#', '##.', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'], '<': ['..#', '.#.', '#..', '.#.', '..#'],
  '3': ['##.', '..#', '.#.', '..#', '##.'], ' ': ['...', '...', '...', '...', '...'],
  '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['##.', '..#', '.#.', '#..', '###'], '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '##.', '..#', '##.'], '6': ['.##', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '.#.', '.#.', '.#.'], '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '##.'], '.': ['.', '.', '.', '.', '#'],
  ',': ['.', '.', '.', '#', '#'], ':': ['.', '#', '.', '#', '.'], '·': ['.', '.', '#', '.', '.'],
  '-': ['...', '...', '###', '...', '...'], "'": ['#', '#', '.', '.', '.'], '’': ['#', '#', '.', '.', '.'],
  '/': ['..#', '..#', '.#.', '#..', '#..'], '?': ['##.', '..#', '.#.', '...', '.#.'],
  '>': ['#..', '.#.', '..#', '.#.', '#..'], '#': ['#.#', '###', '#.#', '###', '#.#'],
  '&': ['.#.', '#.#', '.#.', '#.#', '.##'], '+': ['...', '.#.', '###', '.#.', '...'], '*': ['...', '#.#', '.#.', '#.#', '...'],
};

// Accents : la lettre de base + un ou deux pixels (é, è, ê, à, ç, ë…)
const MARKS = { '\u0301': [[2, -2]], '\u0300': [[0, -2]], '\u0302': [[1, -2]], '\u0308': [[0, -2], [2, -2]], '\u0327': [[1, 5]] };
const split = (ch) => {
  const [base, ...marks] = ch.normalize('NFD');
  return { base, marks: marks.flatMap((m) => MARKS[m] ?? []) };
};

const glyphOf = (ch) => FONT[ch] ?? FONT[split(ch).base] ?? FONT[' '];

export function textWidth(str, s = 1, spacing = 1) {
  const chars = [...str.toUpperCase()];
  return chars.reduce((w, ch) => w + glyphOf(ch)[0].length * s, 0) + (chars.length - 1) * spacing * s;
}

export function text(str, ox, oy, fill, s = 1, spacing = 1) {
  let out = '';
  let x = ox;
  for (const ch of str.toUpperCase()) {
    const glyph = glyphOf(ch);
    out += sprite(glyph, { '#': fill }, x, oy, s);
    for (const [dx, dy] of split(ch).marks) out += rect(x + dx * s, oy + dy * s, s, s, fill);
    x += (glyph[0].length + spacing) * s;
  }
  return out;
}

// Pochette de vinyle stylisée (w x w pixels)
export function sleeve(v, x, y, w = 30, seed = 3) {
  const [bg, fg, accent] = v.colors ?? ['#222', '#eee', '#999'];
  const rand = rng(seed);
  const cx = x + Math.floor(w / 2), cy = y + Math.floor(w / 2);
  let out = rect(x, y, w, w, bg);
  // vraie pochette si une image est fournie, sinon motif dessiné
  if (v.cover) out += `<image href="${v.cover}" x="${x}" y="${y}" width="${w}" height="${w}" preserveAspectRatio="xMidYMid slice"/>`;
  else switch (v.motif) {
    case 'stripes':
      for (let i = 3; i < w - 3; i += 4) out += rect(x + 3, y + i, w - 6, 2, i % 8 === 3 ? fg : accent);
      break;
    case 'wave':
      for (let i = 4; i < w - 4; i++) {
        const h = Math.max(1, Math.round(Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.31)) * (w / 3)));
        out += rect(x + i, cy - Math.floor(h / 2), 1, h, fg);
      }
      out += rect(x + 4, y + w - 5, w - 8, 1, accent);
      break;
    case 'diamond': {
      const rr = Math.floor(w / 3);
      for (let dy = -rr; dy <= rr; dy++) {
        const half = rr - Math.abs(dy);
        out += rect(cx - half, cy + dy, half * 2 + 1, 1, fg);
      }
      out += rect(cx - 1, cy - rr + 3, 2, 2, accent);
      break;
    }
    default: // circle
      out += disc(cx, cy, Math.floor(w / 3), fg) + disc(cx, cy, Math.max(1, Math.floor(w / 10)), accent);
  }
  // usure "grunge" : coins abîmés et petites rayures
  out += rect(x, y, 2, 1, '#00000055') + rect(x + w - 3, y + w - 1, 3, 1, '#ffffff22');
  for (let i = 0; i < 4; i++) out += rect(x + Math.floor(rand() * (w - 2)), y + Math.floor(rand() * (w - 1)), 1 + Math.floor(rand() * 3), 1, '#ffffff18');
  out += rect(x, y, w, 1, '#ffffff20') + rect(x, y + w - 1, w, 1, '#00000060');
  return out;
}

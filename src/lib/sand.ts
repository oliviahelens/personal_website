// Pages for a book that has no first or last one and never shows the same one
// twice: an unknown script, a number that follows from nothing, painted initials,
// whole-page plates, and engravings.
import { engrave } from './engraving';
import { pictures } from './pictures';
import { natural, small, type Inks, type Plate, type Sky } from './natural';
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// The alphabet. The pages change but the script does not, so it is made once,
// from the same seed, out of the few movements a pen makes.
const pen: string[] = [
  'M.1 0V1', 'M.5 0V1', 'M.5 -.4V1', 'M.1 0V1.4', 'M0 .02H.7', 'M.1 .5C.1 -.15 .75 -.15 .75 .5', 'M.1 .5C.1 1.15 .75 1.15 .75 .5',
  'M.6 .1C-.1 -.1 -.1 1.1 .6 .9', 'M.1 .1C.8 -.1 .8 1.1 .1 .9', 'M.1 1C.4 1 .5 .7 .5 0', 'M.05 .5C.25 .2 .45 .8 .7 .5', 'M.5 1C.5 1.5 .1 1.5 .05 1.25',
  'M.1 0L.65 1', 'M.65 0C.5 .6 .3 .8 .05 1', 'M.3 -.33L.42 -.3', 'M.3 .5a.17 .17 0 1 0 .34 0a.17 .17 0 1 0 -.34 0',
];
const script = (() => {
  const chance = seeded(1975);
  return Array.from({ length: 30 }, () => {
    const parts = new Set<string>();
    const size = 2 + Math.floor(chance() * 1.7);
    while (parts.size < size) parts.add(pen[Math.floor(chance() * pen.length)]);
    return new Path2D([...parts].join(''));
  });
})();

type Random = () => number;
export type Spot = [x: number, y: number, w: number, h: number];

const digits = (chance: Random, n: number) => String(1 + Math.floor(chance() * 9)) + Array.from({ length: n - 1 }, () => Math.floor(chance() * 10)).join('');
function folio(chance: Random): [string, string] {
  if (chance() < 0.12) return [digits(chance, 1 + Math.floor(chance() * 3)), digits(chance, 1)];
  return [digits(chance, 1 + Math.floor(chance() ** 0.8 * 9)).replace(/\B(?=(\d{3})+$)/g, ','), ''];
}

// The plates. Each fills a square from -1 to 1, and no two come out the same.
const plates: Plate[] = [
  // a rose window: a few strokes, turned about the middle
  (top, chance, { ink, red, gold, green }) => {
    const fold = 6 + Math.floor(chance() * 5) * 2;
    const rings = [0.97, 0.93, 0.66 + chance() * 0.08, 0.36 + chance() * 0.08, 0.12];
    rings.forEach((r, i) => {
      top.strokeStyle = i % 2 ? gold : ink;
      top.beginPath();
      top.arc(0, 0, r, 0, 7);
      top.stroke();
    });
    const lean = chance() * 0.5;
    for (let i = 0; i < fold; i++) {
      top.save();
      top.rotate((i * 2 * Math.PI) / fold);
      const half = Math.PI / fold;
      for (const [near, far, wide, paint] of [[rings[2], 0.93, 0.95, green], [rings[3], rings[2], 1, red], [rings[4], rings[3], 1, gold]] as const) {
        const mid = near + (far - near) * (0.45 + lean * 0.4);
        const [x, y] = [Math.cos(half * wide) * mid, Math.sin(half * wide) * mid];
        top.beginPath();
        top.moveTo(near, 0);
        top.quadraticCurveTo(x, y, far, 0);
        top.quadraticCurveTo(x, -y, near, 0);
        top.globalAlpha = 0.75;
        top.fillStyle = paint;
        top.fill();
        top.globalAlpha = 1;
        top.strokeStyle = ink;
        top.stroke();
      }
      top.rotate(half);
      top.strokeStyle = gold;
      top.beginPath();
      top.arc(0.84, 0, 0.055, 0, 7);
      top.moveTo(rings[2] - 0.05, 0);
      top.arc(rings[2] - 0.08, 0, 0.03, 0, 7);
      top.stroke();
      top.restore();
    }
  },
  // the head of a sunflower, seed by seed
  (top, chance, { red, gold, green, ink }) => {
    const turn = Math.PI * (3 - Math.sqrt(5)) + (chance() < 0.5 ? 0 : (chance() - 0.5) * 0.03); // a hair off, and the spirals run
    const from = chance() * 7;
    const count = 420;
    for (let i = 1; i < count; i++) {
      const far = Math.sqrt(i / count) * 0.94;
      const a = from + i * turn;
      top.save();
      top.rotate(a);
      top.translate(far, 0);
      top.fillStyle = i < count * 0.2 ? green : i < count * 0.62 ? ink : i % 3 ? gold : red;
      top.beginPath();
      top.ellipse(0, 0, 0.012 + far * 0.026, 0.009 + far * 0.012, 0, 0, 7);
      top.fill();
      top.restore();
    }
  },
  // a round labyrinth, with a way to the middle
  (top, chance, { ink, red, gold }) => {
    const rings = 9;
    top.strokeStyle = ink;
    const width = 0.92 / rings;
    for (let r = 1; r <= rings; r++) {
      const gap = 0.16 / r;
      const at = chance() * 2 * Math.PI;
      top.beginPath();
      top.arc(0, 0, r * width + 0.03, at + gap / 2 + 0.05, at + 2 * Math.PI - gap / 2 - 0.05);
      top.stroke();
      if (r === rings) continue;
      for (let k = 0; k < 1 + Math.floor(r / 3); k++) {
        const wall = at + 0.5 + chance() * (2 * Math.PI - 1);
        top.beginPath();
        top.moveTo(Math.cos(wall) * (r * width + 0.03), Math.sin(wall) * (r * width + 0.03));
        top.lineTo(Math.cos(wall) * ((r + 1) * width + 0.03), Math.sin(wall) * ((r + 1) * width + 0.03));
        top.stroke();
      }
    }
    top.fillStyle = red;
    top.beginPath();
    for (let i = 0; i < 16; i++) top.lineTo(Math.cos((i * Math.PI) / 8) * (i % 2 ? 0.03 : 0.075), Math.sin((i * Math.PI) / 8) * (i % 2 ? 0.03 : 0.075));
    top.fill();
    top.strokeStyle = gold;
    top.beginPath();
    top.arc(0, 0, 0.99, 0, 7);
    top.stroke();
  },
  // dunes under a sun or a moon
  (top, chance, { ink, red, gold }) => {
    const [x, y, r] = [(chance() - 0.5) * 0.9, -0.55 - chance() * 0.15, 0.13 + chance() * 0.09];
    top.fillStyle = chance() < 0.5 ? red : gold;
    top.beginPath();
    top.arc(x, y, r, 0, 7);
    top.fill();
    top.strokeStyle = gold;
    for (let i = 1; i < 5; i++) {
      top.beginPath();
      top.arc(x, y, r + i * 0.055, 0, 7);
      top.stroke();
    }
    const waves = Array.from({ length: 4 }, () => [1 + chance() * 3.5, chance() * 7, 0.05 + chance() * 0.07]);
    for (let k = 0; k < 23; k++) {
      const down = -0.22 + (k / 22) ** 1.25 * 1.2;
      const crest = new Path2D();
      for (let i = 0; i <= 60; i++) {
        const u = i / 30 - 1;
        const swell = waves.reduce((sum, [f, p, h], n) => sum + h * Math.sin(f * u + p + k * 0.13 * (n % 2 ? 1 : -1)), 0);
        crest.lineTo(u, Math.min(0.99, down + swell * (1.15 - k / 26)));
      }
      // Each dune hides what is behind it.
      const sand = new Path2D(crest);
      sand.lineTo(1, 1);
      sand.lineTo(-1, 1);
      top.save();
      top.globalCompositeOperation = 'destination-out';
      top.fill(sand);
      top.restore();
      top.strokeStyle = k % 6 === 3 ? gold : ink;
      top.stroke(crest);
    }
  },
  // wheels of the heavens, with their wanderers
  (top, chance, { ink, red, gold, green }) => {
    for (let i = 0; i < 72; i++) {
      const [c, n] = [Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)];
      top.strokeStyle = i % 6 ? ink : red;
      top.beginPath();
      top.moveTo(c * 0.98, n * 0.98);
      top.lineTo(c * (i % 6 ? 0.94 : 0.9), n * (i % 6 ? 0.94 : 0.9));
      top.stroke();
    }
    for (let i = 1; i < 7; i++) {
      const r = 0.12 + i * 0.12;
      const a = chance() * 7;
      top.strokeStyle = ink;
      top.beginPath();
      top.ellipse(0, 0, r, r * (0.9 + chance() * 0.1), chance() * 3, 0, 7);
      top.stroke();
      top.fillStyle = [gold, red, green, ink][Math.floor(chance() * 4)];
      top.beginPath();
      top.arc(Math.cos(a) * r, Math.sin(a) * r * 0.95, 0.025 + chance() * 0.035, 0, 7);
      top.fill();
    }
    top.fillStyle = gold;
    top.beginPath();
    for (let i = 0; i < 48; i++) top.lineTo(Math.cos((i * Math.PI) / 24) * (i % 2 ? 0.08 : i % 4 ? 0.13 : 0.17), Math.sin((i * Math.PI) / 24) * (i % 2 ? 0.08 : i % 4 ? 0.13 : 0.17));
    top.fill();
  },
  // a plant nobody has seen
  (top, chance, { ink, red, gold, green }) => {
    const grow = (x: number, y: number, way: number, long: number, left: number) => {
      const bend = (chance() - 0.5) * 0.7;
      const [u, v] = [x + Math.cos(way + bend / 2) * long, y + Math.sin(way + bend / 2) * long];
      top.strokeStyle = ink;
      top.beginPath();
      top.moveTo(x, y);
      top.quadraticCurveTo(x + Math.cos(way) * long * 0.5, y + Math.sin(way) * long * 0.5, u, v);
      top.stroke();
      for (const side of [-1, 1]) {
        if (chance() < 0.25) continue;
        top.save();
        top.translate((x + u) / 2, (y + v) / 2);
        top.rotate(way + side * (0.7 + chance() * 0.4));
        top.fillStyle = green;
        top.beginPath();
        top.moveTo(0, 0);
        top.quadraticCurveTo(0.06, 0.045, 0.15, 0);
        top.quadraticCurveTo(0.06, -0.045, 0, 0);
        top.fill();
        top.restore();
      }
      if (left) for (const side of [-1, 1]) grow(u, v, way + bend * 0.5 + side * (0.25 + chance() * 0.35), long * (0.72 + chance() * 0.12), left - 1);
      else
        for (let i = 0; i < 5; i++) {
          top.fillStyle = petal;
          top.beginPath();
          top.ellipse(u + Math.cos(i * 1.257) * 0.035, v + Math.sin(i * 1.257) * 0.035, 0.032, 0.018, i * 1.257, 0, 7);
          top.fill();
          top.fillStyle = heart;
          top.beginPath();
          top.arc(u, v, 0.016, 0, 7);
          top.fill();
        }
    };
    const [petal, heart] = chance() < 0.5 ? [red, gold] : [gold, red];
    grow(0, 0.96, -Math.PI / 2, 0.46, 4);
  },
];

const kept = new Map<string, HTMLCanvasElement>();

// Writes one page. The layout seed says what goes where, and the letter seed only
// which letters it is in, so the same page can be made to say something else.
// Gives back where each letter stands.
export function page(canvas: HTMLCanvasElement, wide: number, tall: number, side: 'left' | 'right', inks: Inks, font: string, layout: number, letters: number, sky: Sky): Spot[] {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  [canvas.width, canvas.height] = [Math.round(wide * dpr), Math.round(tall * dpr)];
  const top = canvas.getContext('2d', { willReadFrequently: true })!;
  const chance = seeded(layout);
  const spell = seeded(letters);
  const between = (a: number, b: number) => a + chance() * (b - a);
  const { ink, red, gold, green, paper } = inks;
  top.lineCap = top.lineJoin = 'round';
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  // Pictures are drawn apart and laid in, since they take a while and a page is
  // often written again. The square in the middle is theirs, and what room is
  // left above and below it.
  const picture = (x: number, y: number, across: number, high: number, from: (Plate[] | 'engraving')[]) => {
    const [w, h] = [across, high].map((v) => Math.round(v * dpr));
    const key = `${layout} ${w} ${ink} ${paper}`;
    if (!kept.has(key)) {
      if (kept.size > 14) kept.delete(kept.keys().next().value!);
      const choose = seeded(layout + 1);
      const kind = from[Math.floor(choose() * from.length)];
      const made = document.createElement('canvas');
      [made.width, made.height] = [w, h];
      const pen = made.getContext('2d')!;
      const old = pictures(layout, from[0] === small, choose);
      if (old.length) {
        // From an old book, as large as the space allows.
        const [cols, rows] = old.length > 1 ? [2, 3] : [1, 1];
        pen.imageSmoothingQuality = 'high';
        old.forEach((image, i) => {
          const [cw, ch] = [w / cols, h / rows];
          const scale = Math.min(cw / image.width, ch / image.height) * (old.length > 1 ? 0.86 : 0.98);
          const [iw, ih] = [image.width * scale, image.height * scale];
          pen.drawImage(image, (i % cols) * cw + (cw - iw) / 2, Math.floor(i / cols) * ch + (ch - ih) / 2, iw, ih);
        });
      } else if (kind === 'engraving') pen.drawImage(engrave(w, choose, rgb(ink), { red: rgb(red), gold: rgb(gold), green: rgb(green) }), 0, (h - w) / 2);
      else {
        const plate = kind[Math.floor(choose() * kind.length)];
        const scale = w * 0.49;
        pen.lineCap = pen.lineJoin = 'round';
        pen.translate(w / 2, h / 2);
        pen.scale(scale, scale);
        pen.lineWidth = Math.max(0.8, across / 300) * dpr / scale;
        plate(pen, choose, inks, sky);
      }
      kept.set(key, made);
    }
    top.drawImage(kept.get(key)!, x, y, across, high);
  };

  // A broad nib, held at a slant: each letter is a few thin strokes side by side.
  const letter = (x: number, y: number, size: number, colour: string, which = spell() ** 1.5) => {
    top.strokeStyle = colour;
    top.lineWidth = 0.075;
    const glyph = script[Math.floor(which * script.length)];
    for (let k = -1.5; k <= 1.5; k++) {
      top.setTransform(dpr * size, 0, dpr * size * -0.08, dpr * size, dpr * (x + k * 0.05 * size), dpr * (y - k * 0.035 * size));
      top.stroke(glyph);
    }
    top.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const stand: Spot[] = [];
  const line = (x: number, y: number, long: number, size: number, colour: string) => {
    let at = 0;
    while (at < long - size * 0.8) {
      const word = Math.min(1 + Math.floor(chance() * 7), Math.floor((long - at) / (size * 0.92)));
      for (let i = 0; i < word; i++, at += size * 0.92) {
        const drop = y + (chance() - 0.5) * size * 0.05;
        letter(x + at, drop, size, colour);
        stand.push([(x + at - size * 0.15) * dpr, (drop - size * 0.46) * dpr, size * 0.92 * dpr, size * 2.02 * dpr]);
      }
      at += size * 0.7;
    }
  };

  top.setTransform(dpr, 0, 0, dpr, 0, 0);
  const margin = wide * 0.11;
  const [base, power] = folio(chance);
  const type = Math.max(12, wide * 0.046);
  top.fillStyle = red;
  top.font = `${type}px Fell, ${font}`;
  const long = top.measureText(base).width;
  const x = side === 'left' ? margin : wide - margin - long - (power ? type * 0.45 : 0);
  top.fillText(base, x, tall * 0.078);
  top.font = `${type * 0.68}px Fell, ${font}`;
  top.fillText(power, x + long + 1, tall * 0.078 - type * 0.38);

  const size = Math.max(5.4, wide / 46); // a letter's height
  if (chance() < 0.44) {
    // A plate, in a gilded frame, with a line beneath to explain it.
    const [l, t, w, h]: Spot = [margin, tall * 0.115, wide - 2 * margin, tall * 0.735];
    for (const [inset, colour, thick] of [[0, gold, 1.6], [3.5, ink, 0.6]] as const) {
      top.strokeStyle = colour;
      top.lineWidth = thick;
      top.strokeRect(l + inset, t + inset, w - inset * 2, h - inset * 2);
    }
    for (const [cx, cy] of [[l, t], [l + w, t], [l, t + h], [l + w, t + h]]) {
      top.fillStyle = red;
      top.beginPath();
      for (const [a, b] of [[0, -4.5], [4.5, 0], [0, 4.5], [-4.5, 0]]) top.lineTo(cx + a, cy + b);
      top.fill();
    }
    const across = w * 0.93;
    const high = Math.min(across * 1.24, h - 10);
    picture(l + (w - across) / 2, t + (h - high) / 2, across, high, [natural, natural, 'engraving', plates]);
    const wideLine = w * between(0.45, 0.8);
    line(l + (w - wideLine) / 2, tall * 0.9, wideLine, size, ink);
    return stand;
  }

  const columns = wide > 230 ? 2 : 1;
  const gutter = wide * 0.065;
  const across = (wide - 2 * margin - gutter * (columns - 1)) / columns;
  const row = size * 2.1;
  const [head, rows] = [tall * 0.125, Math.floor((tall * 0.8) / row)];
  const pictured = chance() < 0.42 ? Math.floor(chance() * columns) : -1;
  const breadth = across * (columns === 1 ? 0.86 : 1);
  const deep = Math.ceil((breadth * 1.1) / row) + 1;
  const start = 7 + Math.floor(chance() * (rows - deep - 11));
  const capital = chance() < 0.75 ? 4 : 0; // how many lines the initial stands beside

  for (let c = 0; c < columns; c++) {
    const left = margin + c * (across + gutter);
    let fresh = c === 0;
    let lines = 5 + Math.floor(chance() * 5);
    for (let r = 0; r < rows; r++) {
      if (c === pictured && r >= start && r < start + deep) continue;
      const y = head + r * row;
      const beside = !c && r < capital ? capital * row * 0.98 : 0;
      const last = --lines <= 0;
      let from = beside;
      if (fresh && !beside) {
        top.fillStyle = [red, gold, green][Math.floor(chance() * 3)];
        top.beginPath();
        for (const [a, b] of [[0, -0.45], [0.45, 0], [0, 0.45], [-0.45, 0]]) top.lineTo(left + size * (0.5 + a), y + size * (0.55 + b));
        top.fill();
        from = size * 1.5;
      }
      line(left + from, y, (last ? Math.max(from + size * 2, across * between(0.35, 0.85)) : across) - from, size, fresh && r ? red : ink);
      fresh = last;
      if (last) lines = 3 + Math.floor(chance() * 6);
    }
  }

  if (capital) {
    // The painted initial: a gilded square, tendrils, and one great letter.
    const box = capital * row - size * 1.1;
    const [l, t] = [margin, head - size * 0.15];
    const ground = [red, green, green][Math.floor(chance() * 3)];
    top.fillStyle = ground;
    top.fillRect(l, t, box, box);
    top.save();
    top.beginPath();
    top.rect(l, t, box, box);
    top.clip();
    top.strokeStyle = gold;
    top.lineWidth = Math.max(0.7, box / 48);
    for (let i = 0; i < 9; i++) {
      const [cx, cy, spin, r0] = [l + chance() * box, t + chance() * box, chance() * 7, box * between(0.1, 0.24)];
      top.beginPath();
      for (let k = 0; k < 26; k++) top.lineTo(cx + Math.cos(spin + k * 0.36) * r0 * (1 - k / 28), cy + Math.sin(spin + k * 0.36) * r0 * (1 - k / 28));
      top.stroke();
    }
    top.restore();
    const which = chance(); // painted, so it stays the same letter
    letter(l + box * 0.31, t + box * 0.25, box * 0.52, ground, which);
    letter(l + box * 0.29, t + box * 0.24, box * 0.52, paper, which);
    top.strokeStyle = gold;
    top.lineWidth = Math.max(1.2, box / 26);
    top.strokeRect(l, t, box, box);
  }
  if (pictured < 0) return stand;
  picture(margin + pictured * (across + gutter) + (across - breadth) / 2, head + (start - 0.1) * row, breadth, breadth * 1.1, [small, 'engraving']);
  return stand;
}

// Ink taken apart into grains: where each one lies, and which colour it is.
export type Grain = { x: number; y: number; colour: number };
// Six steps of each of red, green and blue, for what the inks do not cover.
const tone = (v: number) => Math.round(v / 51);
export const tones = Array.from({ length: 216 }, (_, i) => [Math.floor(i / 36) * 51, (Math.floor(i / 6) % 6) * 51, (i % 6) * 51]);

export function grains(canvas: HTMLCanvasElement, colours: number[][], spacing: number, area: Spot = [0, 0, canvas.width, canvas.height]): Grain[] {
  const [left, top, w, h] = area.map(Math.round);
  if (w < 1 || h < 1) return [];
  const { data } = canvas.getContext('2d', { willReadFrequently: true })!.getImageData(left, top, w, h);
  const found: Grain[] = [];
  const few = colours.length - tones.length;
  for (let y = 0; y < h; y += spacing)
    for (let x = 0; x < w; x += spacing) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 110) continue;
      let [colour, least] = [0, Infinity];
      // Mostly one of the book's few inks; a picture may have any colour.
      for (let n = 0; n < few; n++) {
        const c = colours[n];
        const off = Math.abs(c[0] - data[i]) + Math.abs(c[1] - data[i + 1]) + Math.abs(c[2] - data[i + 2]);
        if (off < least) [colour, least] = [n, off];
      }
      if (least > 45) colour = few + 36 * tone(data[i]) + 6 * tone(data[i + 1]) + tone(data[i + 2]);
      found.push({ x: left + x, y: top + y, colour });
    }
  return found;
}

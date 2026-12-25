// Pages for a book that has no first or last one and never shows the same one
// twice: an unknown script, a number that follows from nothing, painted initials,
// whole-page plates, and engravings.
import { anchor } from './anchor';
import { count as things, engrave } from './engraving';
import { flourish, letter, room, type Width } from './hand';
import { mix } from './brush';
import { dress, flower, frame, gild, initial, vine, wreath } from './ornament';
import { colours, pictures, sprigs } from './pictures';
import { count as capitals } from './initials';
import { unlike, upto } from './unlike';
import { natural, small, type Inks, type Plate, type Sky } from './natural';
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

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
function keep(key: string, w: number, h: number, draw: (pen: CanvasRenderingContext2D) => void) {
  let made = kept.get(key);
  if (!made) {
    if (kept.size > 26) kept.delete(kept.keys().next().value!);
    made = document.createElement('canvas');
    [made.width, made.height] = [w, h];
    const pen = made.getContext('2d')!;
    pen.lineCap = pen.lineJoin = 'round';
    draw(pen);
    kept.set(key, made);
  }
  return made;
}

// How finely to draw a page: small ones can be as sharp as any screen.
export const fine = (wide: number) => (wide < 230 ? 3 : 2);

// Whether a page is a plate, rather than writing.
export const pictured = (layout: number) => seeded(layout)() < 0.46;
// Or writing in plain columns.
export const columned = (layout: number) => !pictured(layout) && seeded(layout)() < 0.6;

// What is settled about a page beforehand, for the few that Borges described.
export type Told = { folio: string; anchor?: boolean };

// Writes one page. The layout seed says what goes where, and the letter seed only
// which letters it is in, so the same page can be made to say something else.
// Gives back where each letter stands.
export function page(canvas: HTMLCanvasElement, wide: number, tall: number, side: 'left' | 'right', inks: Inks, font: string, layout: number, letters: number, sky: Sky, facing?: string[], told?: Told): Spot[] {
  const dpr = Math.min(fine(wide), window.devicePixelRatio || 1);
  [canvas.width, canvas.height] = [Math.round(wide * dpr), Math.round(tall * dpr)];
  const top = canvas.getContext('2d', { willReadFrequently: true })!;
  const chance = seeded(layout);
  const roll = chance(); // what kind of page
  const spell = seeded(letters);
  const between = (a: number, b: number) => a + chance() * (b - a);
  const { ink, red, gold, green, blue, paper } = inks;
  const name = `${layout} ${canvas.width} ${ink} ${paper} ${facing}`;
  top.lineCap = top.lineJoin = 'round';
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  // Pictures are drawn apart and laid in, since they take a while and a page is
  // often written again.
  const picture = (x: number, y: number, across: number, high: number, from: (Plate[] | 'engraving')[], ringed = false) => {
    const [w, h] = [across, high].map((v) => Math.round(v * dpr));
    const made = keep(`${name} picture`, w, h, (pen) => {
      const choose = seeded(layout + 1);
      const kind = from[Math.floor(choose() * from.length)];
      const old = pictures(layout, from[0] === small, choose);
      if (old.length) {
        // From an old book, as large as the space allows.
        const [cols, rows] = old.length > 1 ? [2, 3] : [1, 1];
        // One creature on a page to itself looks lost without a wreath.
        const alone = ringed && old.length === 1 && old[0].width > old[0].height * 1.02;
        if (alone) wreath(pen, w / 2, h / 2, w * 0.485, dress(pen, inks, choose, w), choose);
        pen.imageSmoothingQuality = 'high';
        old.forEach((image, i) => {
          const [cw, ch] = [w / cols, h / rows];
          const scale = Math.min(cw / image.width, ch / image.height, alone ? (w * 0.8) / Math.hypot(image.width, image.height) : 9) * (old.length > 1 ? 0.86 : 0.98);
          const [iw, ih] = [image.width * scale, image.height * scale];
          pen.drawImage(image, (i % cols) * cw + (cw - iw) / 2, Math.floor(i / cols) * ch + (ch - ih) / 2, iw, ih);
        });
      } else if (kind === 'engraving') pen.drawImage(engrave(unlike('engraving', layout, upto(things), choose), w, choose, rgb(ink), { red: rgb(red), gold: rgb(gold), green: rgb(green) }), 0, (h - w) / 2);
      else {
        const plate = unlike('drawing', layout, kind, choose);
        const scale = w * 0.49;
        pen.translate(w / 2, h / 2);
        pen.scale(scale, scale);
        pen.lineWidth = Math.max(0.8, across / 300) * dpr / scale;
        plate(pen, choose, inks, sky);
      }
    });
    top.drawImage(made, x, y, across, high);
  };
  // So is everything a painter would add, all on one sheet.
  const paint = (draw: (pen: CanvasRenderingContext2D, chance: Random) => void) => {
    const made = keep(`${name} paint`, canvas.width, canvas.height, (pen) => {
      pen.scale(dpr, dpr);
      draw(pen, seeded(layout + 2));
    });
    top.drawImage(made, 0, 0, wide, tall);
  };

  const stand: Spot[] = [];
  // Words, of letters whose widths the layout settles, spread to fill the line.
  const line = (x: number, y: number, long: number, size: number, colour: string, full = true, opens = '', grand = 1) => {
    const takes = (w: Width) => room[w] * size * (w === 'first' ? grand : 1);
    const words: Width[][] = [];
    const gap = size * 0.72;
    let used = -gap;
    for (let miss = 0; miss < 4; ) {
      const count = 1 + Math.floor(chance() ** 1.15 * (8 - miss * 2));
      const word = Array.from({ length: count }, (_, i): Width => {
        if (opens && !words.length && !i) return 'first';
        const roll = chance();
        return i === count - 1 && count > 1 && roll < 0.4 ? 'last' : roll < 0.42 ? 'narrow' : roll < 0.89 ? 'middling' : 'wide';
      });
      const width = word.reduce((sum, w) => sum + takes(w), 0);
      if (used + gap + width > long) miss++;
      else {
        words.push(word);
        used += gap + width;
      }
    }
    const spread = gap + (full && words.length > 1 ? Math.min(size * 1.1, (long - used) / (words.length - 1)) : 0);
    let at = x;
    for (const word of words) {
      top.globalAlpha = 0.84 + chance() * 0.16; // a quill runs dry, and is dipped again
      for (const w of word) {
        top.strokeStyle = top.fillStyle = w === 'first' ? opens : colour;
        // A great capital stands on the line and rises above it.
        const s = w === 'first' ? size * grand : size;
        const which = s > size ? (unlike('capital', `${layout} ${Math.round((y / tall) * 100)}`, upto(5), chance, 3) + 0.5) / 5 : spell() ** 1.25;
        letter(top, at, y + (size - s) * 0.8, s, w, which);
        stand.push([(at - size * 0.04) * dpr, (y - size * 1.1 - (s - size) * 1.9) * dpr, takes(w) * dpr, (size * 3.02 + (s - size) * 2.8) * dpr]);
        at += takes(w);
      }
      at += spread;
    }
    top.globalAlpha = 1;
    return used;
  };

  top.setTransform(dpr, 0, 0, dpr, 0, 0);
  const margin = wide * 0.11;
  const drawn = folio(chance);
  const [base, power] = told ? [told.folio, ''] : drawn;
  const type = Math.max(9.5, wide * 0.046);
  const number = (x: number) => {
    top.fillStyle = facing?.[0] ?? red;
    top.font = `${type}px Fell, ${font}`;
    const long = top.measureText(base).width;
    const l = side === 'left' ? x : wide - x - long - (power ? type * 0.45 : 0);
    top.fillText(base, l, tall * 0.074);
    top.font = `${type * 0.68}px Fell, ${font}`;
    top.fillText(power, l + long + 1, tall * 0.074 - type * 0.38);
  };

  const size = Math.max(2.6, wide / 75); // the height of a letter's body
  const row = size * 3.05;
  const mark = (x: number, y: number, r: number, colour: string) => {
    top.fillStyle = colour;
    top.beginPath();
    for (const [a, b] of [[0, -r], [r, 0], [0, r], [-r, 0]]) top.lineTo(x + a, y + b);
    top.fill();
  };

  if (roll < 0.46) {
    // A plate in a gilded frame, sometimes with a round head, and a line beneath.
    const [l, t, w, h]: Spot = [margin, tall * 0.115, wide - 2 * margin, tall * 0.735];
    const arch = chance() < 0.56;
    const across = w * (arch ? 0.84 : 0.92);
    const high = Math.min(across * 1.24, h - (arch ? h * 0.13 : 10));
    top.save();
    if (arch) {
      const r = w / 2 - 9;
      top.beginPath();
      top.moveTo(l + 9, t + h - 9);
      top.arc(l + w / 2, t + 9 + r, r, Math.PI, 0);
      top.lineTo(l + w - 9, t + h - 9);
      top.clip();
    }
    picture(l + (w - across) / 2, t + (arch ? h - high - h * 0.025 : (h - high) / 2), across, high, [natural, natural, 'engraving', plates], !arch);
    top.restore();
    facing = colours(layout);
    number(margin);
    paint((pen, chance) => frame(pen, l, t, w, h, inks, dress(pen, inks, chance, wide, facing), arch, chance));
    const wideLine = w * between(0.5, 0.8);
    line(l + (w - wideLine) / 2, tall * 0.9, wideLine, size, ink);
    return stand;
  }

  // Written pages: in two columns, in one with a painted margin, bordered all
  // round, or in verse.
  const narrow = wide < 230;
  const kind = roll < 0.6 ? 'columns' : roll < 0.76 ? 'margin' : roll < 0.83 ? (narrow ? 'margin' : 'border') : roll < 0.95 ? 'flower' : 'verse';
  const [bright, other] = facing ?? [red, mix(blue, ink, 0.35)];
  const outer = kind === 'margin' ? wide * 0.27 : kind === 'border' ? wide * 0.205 : margin;
  const inner = kind === 'border' ? wide * 0.205 : margin;
  const start = side === 'left' ? outer : inner;
  const body = wide - outer - inner;
  number(kind === 'margin' ? wide * 0.07 : margin);
  const columns = kind === 'columns' && !narrow ? 2 : 1;
  const gutter = wide * 0.06;
  const across = (body - gutter * (columns - 1)) / columns;
  const head = tall * (kind === 'border' ? 0.212 : 0.132);
  const rows = Math.floor((tall * (kind === 'border' ? 0.635 : 0.79)) / row);

  if (kind === 'flower') {
    // A few lines in a large hand, and beneath them one flower and what came to it.
    const big = size * 1.32;
    const few = narrow ? 3 + Math.floor(chance() * 3) : 5 + Math.floor(chance() * 4);
    let y = head + big * 0.6;
    for (let r = 0; r < few; r++, y += big * 3.05) {
      const long = body * (r ? between(0.72, 1) : 0.94);
      line(start + (body - long) / 2, y, long, big, r ? ink : bright, r > 0 && r < few - 1, r ? '' : other, 1.7);
    }
    y -= big * 0.9;
    const floor = tall * 0.935;
    paint((pen, chance) => {
      pen.imageSmoothingQuality = 'high';
      const [plant, one, two] = sprigs(`${layout} flower`, ['plants', 'creatures', 'creatures'], true);
      if (!plant) return;
      const fit = Math.min((floor - y) / plant.height, (body * 0.72) / plant.width);
      const [w, h] = [plant.width * fit, plant.height * fit];
      const lean = (chance() - 0.5) * body * 0.16;
      pen.drawImage(plant, wide / 2 - w / 2 + lean, floor - h, w, h);
      [one, two].forEach((it, i) => {
        if (!it || (i && chance() < 0.35)) return;
        const s = (wide * (0.13 + chance() * 0.05)) / Math.max(it.width, it.height);
        const side = i ? 1 : -1;
        const gap = (body - w) / 2 + side * lean;
        const x = side < 0 ? start + Math.min(gap * 0.5, wide * 0.09) : start + body - Math.min(gap * 0.5, wide * 0.09);
        pen.save();
        pen.translate(x, y + (floor - y) * (i ? 0.72 + chance() * 0.18 : 0.12 + chance() * 0.3));
        pen.rotate(side * (0.25 + chance() * 0.5));
        pen.drawImage(it, (-it.width * s) / 2, (-it.height * s) / 2, it.width * s, it.height * s);
        pen.restore();
      });
    });
    return stand;
  }

  if (kind === 'verse') {
    // Stanzas down the middle, each line begun in colour, and a flourish to end.
    let y = head + row;
    const stanza = 4 + Math.floor(chance() * 3);
    const deep = Math.floor((rows - 4) / (stanza + 1.2));
    const tint = bright;
    for (let s = 0; s < deep; s++, y += row * 1.2)
      for (let r = 0; r < stanza; r++, y += row) {
        const long = body * between(0.62, 0.86) - (r % 2 ? size * 3 : 0);
        const x = wide * 0.16 + (r % 2 ? size * 3 : 0);
        line(x, y, long, size * 1.08, r ? ink : tint, false, r ? '' : other, 1.7);
      }
    const end = (y + tall * 0.93) / 2 - row * 0.4;
    paint((pen, chance) => {
      const d = dress(pen, inks, chance, wide, facing);
      const w = Math.min(wide * 0.13, (tall * 0.95 - y) * 0.9);
      if (chance() < 0.6) {
        const loops = 3 + 2 * Math.floor(chance() * 2);
        flourish(pen, wide / 2, end, Math.min(body * 0.72, w * loops * 1.3), loops, ink, bright);
        return;
      }
      for (const s of [-1, 1]) vine(pen, wide / 2 + s * w * 0.3, end, s > 0 ? 0 : Math.PI, w * 2, w, d, chance, s);
      flower(pen, wide / 2, end, w * 0.3, d.flowers[0]);
    });
    return stand;
  }

  const capital = kind === 'border' ? 7 : chance() < 0.72 ? (chance() < 0.5 ? 6 : 5) : 0; // how many lines the initial stands beside
  const held = kind !== 'border' && (chance() < 0.42 || told?.anchor) ? Math.floor(chance() * columns) : -1;
  const breadth = across * (columns === 1 ? 0.7 : 1);
  const deep = Math.ceil((breadth * 1.1) / row) + 1;
  const from = 7 + Math.floor(chance() * Math.max(1, rows - deep - 10));
  const box = capital * row - size * 0.9;
  for (let c = 0; c < columns; c++) {
    const left = start + c * (across + gutter);
    let fresh = c === 0;
    let rubric = true;
    let lines = 7 + Math.floor(chance() * 7);
    for (let r = 0; r < rows; r++) {
      if (c === held && r >= from && r < from + deep) continue;
      const y = head + r * row;
      const beside = !c && r < capital ? box + size * 1.2 : 0;
      const last = --lines <= 0 || r === rows - 1;
      const at = beside;
      const opens = fresh && !beside ? (rubric ? other : bright) : '';
      const tint = r && fresh && rubric ? bright : !r && !c && capital ? bright : ink;
      line(left + at, y, (last ? Math.max(at + size * 4, across * between(0.4, 0.9)) : across) - at, size, tint, !last, opens);
      fresh = last;
      if (last) {
        lines = 5 + Math.floor(chance() * 9);
        rubric = chance() < 0.4;
      }
    }
  }

  if (capital || kind !== 'columns')
    paint((pen, chance) => {
      const d = dress(pen, inks, chance, wide, facing);
      const [l, t] = [start, head - size * 0.95];
      const foot = head + rows * row - size * 1.4;
      if (kind === 'border') {
        const w = wide * 0.105;
        const [x0, x1, y0, y1] = [wide * 0.095, wide * 0.905, tall * 0.135, tall * 0.905];
        vine(pen, x0, y1 - w * 0.6, -Math.PI / 2, y1 - y0 - w * 1.2, w, d, chance, 1);
        vine(pen, x1, y1 - w * 0.6, -Math.PI / 2, y1 - y0 - w * 1.2, w, d, chance, 1);
        vine(pen, x0 + w * 0.6, y1, 0, x1 - x0 - w * 1.2, w, d, chance, -1);
        vine(pen, x0 + w * 0.6, y0, 0, x1 - x0 - w * 1.2, w, d, chance, -1);
        for (const x of [x0, x1]) for (const y of [y0, y1]) flower(pen, x, y, w * 0.34, d.flowers[0]);
        const [il, it, iw, ih] = [x0 + w * 0.62, y0 + w * 0.62, x1 - x0 - w * 1.24, y1 - y0 - w * 1.24];
        pen.strokeStyle = gild(pen, gold, 0, 0, wide);
        pen.lineWidth = 1.8;
        pen.strokeRect(il, it, iw, ih);
        pen.strokeStyle = ink;
        pen.lineWidth = 0.4;
        pen.strokeRect(il + 2.4, it + 2.4, iw - 4.8, ih - 4.8);
      } else if (kind === 'margin') {
        const w = wide * 0.155;
        const x = side === 'left' ? wide * 0.16 : wide * 0.84;
        const strewn = chance() < 0.6 ? sprigs(`${layout} margin`, ['plants', 'creatures', 'plants', 'creatures', 'plants']) : [];
        if (strewn.length < 5) vine(pen, x, foot, -Math.PI / 2, foot - t, w, d, chance, side === 'left' ? 1 : -1);
        else {
          // Or the margin is strewn with whatever was picked or caught that day.
          pen.imageSmoothingQuality = 'high';
          const most = narrow ? 3 : 5;
          let y = foot;
          for (const [i, it] of strewn.slice(0, most).entries()) {
            const plant = i % 2 === 0;
            const s = Math.min((wide * (plant ? 0.18 : 0.12)) / it.width, ((foot - t) * (plant ? 0.27 : 0.1)) / it.height);
            const [iw, ih] = [it.width * s, it.height * s];
            if (y - ih < t) break;
            pen.save();
            pen.translate(x + (chance() - 0.5) * wide * 0.02, y - ih / 2);
            pen.rotate(plant ? (chance() - 0.5) * 0.24 : (chance() - 0.5) * 1.5);
            pen.drawImage(it, -iw / 2, -ih / 2, iw, ih);
            pen.restore();
            y -= ih + (foot - t) * 0.035;
          }
        }
      }
      // Its tails go down the edge of the page, unless a vine is there already.
      const free = kind !== 'margin' || side === 'right';
      if (capital) initial(pen, l, t, box, free ? (foot - t - box) * (0.55 + chance() * 0.45) : 0, free ? tall * 0.028 : 0, inks, facing, kind === 'border', unlike('initial', layout, upto(capitals), chance, 3), chance);
    });
  if (held < 0) return stand;
  if (told?.anchor) {
    // Small, as in a dictionary.
    anchor(top, start + held * (across + gutter) + across / 2, head + (from - 0.3) * row + breadth * 0.53, breadth * 0.4, ink, seeded(layout + 3));
    return stand;
  }
  picture(start + held * (across + gutter) + (across - breadth) / 2, head + (from - 0.3) * row, breadth, breadth * 1.1, [small, 'engraving']);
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

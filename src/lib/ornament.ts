// What a painter adds when the scribe has done: gold, vines, wreaths and initials.
import { blade, bloom, bud, climb, mix, tendril } from './brush';
import { flourished } from './initials';
import type { Inks } from './natural';

type Random = () => number;
type Pen = CanvasRenderingContext2D;
// Gold leaf catches the light in bands.
export function gild(pen: Pen, gold: string, x: number, y: number, long: number) {
  const leaf = pen.createLinearGradient(x, y, x + long * 0.75, y + long);
  const [bright, deep] = [mix(gold, '#fff0b8', 0.55), mix(gold, '#6b3f10', 0.38)];
  for (let i = 0; i <= 10; i++) leaf.addColorStop(i / 10, [gold, bright, gold, deep, gold][(i * 3) % 5]);
  return leaf;
}

export type Dress = { leaves: string[][]; flowers: string[]; gold: string | CanvasGradient; stem: string };
export function dress(pen: Pen, inks: Inks, chance: Random, long: number, tint?: string[]): Dress {
  const { ink, paper, green, gold } = inks;
  // Flowers take the colours of the plate, but for green, which is for leaves.
  const leafy = (c: string) => parseInt(c.slice(3, 5), 16) > parseInt(c.slice(1, 3), 16) && parseInt(c.slice(3, 5), 16) > parseInt(c.slice(5, 7), 16);
  const flowers = tint?.map((c, i) => (leafy(c) ? mix(i ? inks.rose : gold, paper, 0.3) : mix(c, '#fff0d0', 0.14))) ?? [[inks.red, inks.rose], [inks.blue, inks.red], [inks.rose, inks.blue], [inks.red, gold]][Math.floor(chance() * 4)];
  const [deep, turned] = [mix(green, ink, 0.6), mix(gold, ink, 0.6)];
  const greens = [[0.26, 0.1], [0.38, 0.0], [0.14, 0.24]].map(([a, b]) => [mix(green, paper, a), mix(green, ink, b), deep]);
  const golds = [[0.22, 0], [0.36, 0.08]].map(([a, b]) => [mix(gold, paper, a), mix(gold, ink, b), turned]);
  // Mostly green with a leaf or two turned, or the other way about.
  const autumn = chance() < 0.3;
  return { leaves: autumn ? [...golds, ...golds, greens[0]] : [...greens, ...greens, golds[0]], flowers, gold: gild(pen, gold, 0, 0, long), stem: mix(green, ink, autumn ? 0.75 : 0.45) };
}

// No two of these are alike, but each is always the same in the same place.
const settled = (a: number, b: number): Random => {
  let s = Math.floor(Math.abs(a * 7919 + b * 104729)) % 2147483646 + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
function leaf(pen: Pen, x: number, y: number, way: number, long: number, d: Dress) {
  const chance = settled(x + way, y);
  blade(pen, x, y, way, long * (1.15 + chance() * 0.25), (chance() - 0.5) * 0.7, 0.23, d.leaves[Math.floor(chance() * d.leaves.length)], chance);
}
export function flower(pen: Pen, x: number, y: number, r: number, colour: string) {
  bloom(pen, x, y, r * 1.12, colour, settled(x, y));
}

// A run of vine from one place toward another.
export function vine(pen: Pen, x: number, y: number, way: number, long: number, wide: number, d: Dress, chance: Random, side = 1) {
  climb(pen, x, y, way, long, wide, { stem: d.stem, leaves: d.leaves, flowers: d.flowers }, chance, side);
}

// A ring of leaves with a flower or two.
export function wreath(pen: Pen, x: number, y: number, r: number, d: Dress, chance: Random) {
  const n = 46;
  pen.strokeStyle = d.stem;
  for (const turn of [0, 1]) {
    pen.lineWidth = r * 0.012;
    pen.beginPath();
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * 2 * Math.PI;
      const far = r * (0.93 + 0.022 * Math.sin(a * 9 + turn * Math.PI));
      pen.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
    }
    pen.stroke();
  }
  for (let i = 0; i < n; i++) {
    // Two boughs, from the foot up either side.
    const half = i < n / 2 ? 1 : -1;
    const a = Math.PI / 2 + half * ((i % (n / 2)) / (n / 2)) * Math.PI * 0.97 + half * 0.05;
    for (const s of [-1, 1]) leaf(pen, x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93, a + (half * Math.PI) / 2 + s * 0.62, r * (0.1 + chance() * 0.025), d);
  }
  for (const [a, size] of [[Math.PI / 2, 0.115], [Math.PI / 2 - 0.2, 0.075], [Math.PI / 2 + 0.2, 0.075], [-Math.PI / 2, 0.07]]) flower(pen, x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93, r * size, d.flowers[size > 0.1 ? 0 : 1]);
}

// What grows in the corner over an arch: one spray that climbs from the foot of the
// curve, flowers where there is room, and thins away toward the crown. `r` is the
// arch and (x, y) its middle.
function spray(pen: Pen, x: number, y: number, r: number, side: number, ground: string, d: Dress, inks: Inks, chance: Random) {
  const stem = mix(ground, inks.paper, 0.78);
  const leaves = [[0.72, 0.5], [0.6, 0.38], [0.8, 0.6]].map(([a, b]) => [mix(ground, inks.paper, a), mix(ground, inks.paper, b), mix(ground, inks.ink, 0.35)]);
  const turned = [mix(inks.gold, inks.paper, 0.3), inks.gold, mix(inks.gold, inks.ink, 0.5)];
  const deg = Math.PI / 180;
  // Half the room between the curve and the corner, and the way through the middle of it.
  const room = (a: number) => (r / Math.max(Math.cos(a), Math.sin(a)) - r) / 2;
  const [sway, lean] = [chance() * 6, (chance() - 0.5) * 0.3];
  const heart = (43 + chance() * 4) * deg;
  const at = (a: number) => {
    // It wanders, but always comes back to where the flower is to be.
    const stray = Math.min(1, Math.abs(a - heart) / 0.4);
    const far = r + room(a) * (0.98 + stray * (lean + 0.42 * Math.sin(a * 9 + sway)));
    return [x + side * Math.cos(a) * far, y - Math.sin(a) * far] as const;
  };
  const heading = (a: number) => {
    const [[p, q], [u, v]] = [at(a - 0.02), at(a + 0.02)];
    return Math.atan2(v - q, u - p);
  };
  const [foot, crown] = [9 * deg, 80 * deg];
  pen.lineCap = 'round';
  pen.strokeStyle = stem;
  for (let i = 0; i < 70; i++) {
    const [a, b] = [i, i + 1].map((k) => foot + ((crown - foot) * k) / 70);
    pen.lineWidth = r * (0.0165 - 0.011 * (i / 70));
    pen.beginPath();
    pen.moveTo(...at(a));
    pen.lineTo(...at(b));
    pen.stroke();
  }
  for (const [a, out] of [[27, 1], [58, -1], [66, 1]]) if (chance() < 0.8) tendril(pen, ...at(a * deg), heading(a * deg) + out * side * 0.5, out * side, room(a * deg) * 5.5, r * 0.0085, stem);
  // Leaves, larger where there is more room, on one side and then the other.
  let out = chance() < 0.5 ? 1 : -1;
  for (let a = foot + 0.05; a < crown - 0.03; a += (0.062 + chance() * 0.035) * (1 + room(a) / r * 1.6), out = -out) {
    const [u, v] = at(a);
    const long = Math.min(r * 0.2, room(a) * (1.35 + chance() * 0.35)) + r * 0.022;
    blade(pen, u, v, heading(a) + out * (0.42 + chance() * 0.4), long, -out * (0.12 + chance() * 0.3), 0.19 + chance() * 0.05, chance() < 0.16 ? turned : leaves[Math.floor(chance() * 3)], chance);
  }
  const [hx, hy] = at(heart);
  // Broad leaves behind the flower, reaching into the corner.
  const corner = Math.atan2(-1, side);
  for (const off of [-1.25, -0.5, 0.35, 1.15]) blade(pen, hx, hy, corner + off + (chance() - 0.5) * 0.25, r * (0.19 + chance() * 0.03), (chance() - 0.5) * 0.5, 0.2, leaves[Math.floor(chance() * 3)], chance);
  for (const [a, size] of [[29, 0.04], [59, 0.042]]) {
    const [where, out] = [(a + chance() * 3) * deg, chance() < 0.5 ? 1 : -1];
    bud(pen, ...at(where), heading(where) + out * (0.5 + chance() * 0.25), out, r * size, d.flowers[1], stem, leaves[0], chance);
  }
  bloom(pen, hx, hy, r * 0.125, d.flowers[0], chance);
}

// A double rule, square or with a round head, and vines in the corners it leaves.
export function frame(pen: Pen, l: number, t: number, w: number, h: number, inks: Inks, d: Dress, arch: boolean, chance: Random) {
  const outline = (inset: number) => {
    pen.beginPath();
    pen.rect(l + inset, t + inset, w - inset * 2, h - inset * 2);
  };
  outline(0);
  pen.strokeStyle = d.gold;
  pen.lineWidth = 2.4;
  pen.stroke();
  if (!arch) {
    outline(3.6);
    pen.strokeStyle = inks.ink;
    pen.lineWidth = 0.55;
    pen.stroke();
    for (const [cx, cy, a] of [[l, t, 0], [l + w, t, 1], [l + w, t + h, 2], [l, t + h, 3]]) {
      flower(pen, cx, cy, w * 0.024, d.flowers[0]);
      pen.save();
      pen.translate(cx, cy);
      pen.rotate((a * Math.PI) / 2);
      for (const [way, long] of [[0.28, 0.05], [Math.PI / 2 - 0.28, 0.05], [Math.PI / 4, 0.04]]) leaf(pen, Math.cos(way) * w * 0.028, Math.sin(way) * w * 0.028, way, w * long, d);
      pen.restore();
    }
    return;
  }
  // The arch, and a coloured ground above it.
  const [x, r] = [l + w / 2, w / 2 - 7];
  const spring = t + 7 + r;
  const round = new Path2D();
  round.moveTo(x - r, t + h - 7);
  round.arc(x, spring, r, Math.PI, 0);
  round.lineTo(x + r, t + h - 7);
  round.closePath();
  const corners = new Path2D();
  corners.moveTo(l + 7, spring);
  corners.arc(x, spring, r, Math.PI, 0);
  corners.lineTo(l + w - 7, t + 7);
  corners.lineTo(l + 7, t + 7);
  corners.closePath();
  pen.save();
  const ground = mix(chance() < 0.5 ? inks.green : inks.blue, inks.ink, 0.12);
  pen.fillStyle = ground;
  pen.fill(corners);
  pen.clip(corners);
  for (const s of [-1, 1]) spray(pen, x, spring, r, s, ground, d, inks, chance);
  pen.restore();
  pen.strokeStyle = d.gold;
  pen.lineWidth = 2.2;
  pen.stroke(round);
  pen.strokeStyle = inks.ink;
  pen.lineWidth = 0.4;
  outline(1.8);
  pen.stroke();
}

// The great letter a page opens with: in coloured inks with long tails, or, where
// there is a border to match, in gold on a deep ground.
export function initial(pen: Pen, l: number, t: number, box: number, down: number, up: number, inks: Inks, tint: string[] | undefined, gilded: boolean, which: number, chance: Random) {
  const blue = mix(inks.blue, inks.ink, 0.42);
  if (gilded) {
    const ground = tint ? mix(tint[0], '#101408', 0.12) : [inks.green, inks.red, blue][Math.floor(chance() * 3)];
    const wash = pen.createRadialGradient(l + box / 2, t + box / 2, box * 0.05, l + box / 2, t + box / 2, box * 0.72);
    wash.addColorStop(0, mix(ground, '#101408', 0.1));
    wash.addColorStop(1, mix(ground, '#101408', 0.4));
    const gold = gild(pen, inks.gold, l, t, box);
    flourished(pen, l, t, box, 0, 0, {
      letter: gold,
      fine: mix(ground, inks.paper, 0.4),
      second: inks.gold,
      ground: wash,
      edge: gold,
      growth: { stem: mix(ground, inks.paper, 0.5), leaves: [[0.5, 0.3], [0.38, 0.2], [0.44, 0.34]].map(([a, b]) => [mix(ground, inks.paper, a), mix(ground, inks.paper, b), mix(ground, '#101408', 0.5)]), flowers: [mix(tint?.[1] ?? inks.rose, inks.paper, 0.25), mix(inks.gold, inks.paper, 0.25)] },
    }, which, chance);
    return;
  }
  const [letter, fine] = tint ?? [[inks.red, blue], [blue, inks.red], [mix(inks.green, inks.ink, 0.2), inks.red]][Math.floor(chance() * 3)];
  flourished(pen, l, t, box, down, up, { letter, fine, second: letter }, which, chance);
}

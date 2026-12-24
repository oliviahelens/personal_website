// What a painter adds when the scribe has done: gold, vines, wreaths and initials.
import { flourished } from './initials';
import type { Inks } from './natural';

type Random = () => number;
type Pen = CanvasRenderingContext2D;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a: string, b: string, part: number) => {
  const [p, q] = [rgb(a), rgb(b)];
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * part).toString(16).padStart(2, '0')).join('')}`;
};

// Gold leaf catches the light in bands.
export function gild(pen: Pen, gold: string, x: number, y: number, long: number) {
  const leaf = pen.createLinearGradient(x, y, x + long * 0.75, y + long);
  const [bright, deep] = [mix(gold, '#fff0b8', 0.55), mix(gold, '#6b3f10', 0.38)];
  for (let i = 0; i <= 10; i++) leaf.addColorStop(i / 10, [gold, bright, gold, deep, gold][(i * 3) % 5]);
  return leaf;
}

export type Dress = { leaf: string[]; flowers: string[]; gold: string | CanvasGradient; stem: string; ink: string };
export function dress(pen: Pen, inks: Inks, chance: Random, long: number, tint?: string[]): Dress {
  const gold = gild(pen, inks.gold, 0, 0, long);
  const ivy = chance() < 0.4;
  const lit = tint?.map((c) => mix(c, '#fff0d0', 0.14));
  const flowers = lit ?? [[inks.red, inks.rose], [inks.blue, inks.red], [inks.rose, inks.blue], [inks.red, inks.gold]][Math.floor(chance() * 4)];
  return { leaf: ivy ? [mix(inks.gold, inks.paper, 0.22), inks.gold, mix(inks.gold, inks.ink, 0.6)] : [mix(inks.green, inks.paper, 0.26), mix(inks.green, inks.ink, 0.1), mix(inks.green, inks.ink, 0.6)], flowers, gold, stem: ivy ? inks.ink : mix(inks.green, inks.ink, 0.45), ink: inks.ink };
}

// No two of these are alike, but each is always the same in the same place.
const settled = (a: number, b: number): Random => {
  let s = Math.floor(Math.abs(a * 7919 + b * 104729)) % 2147483646 + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
function leaf(pen: Pen, x: number, y: number, way: number, long: number, d: Dress) {
  const chance = settled(x + way, y);
  blade(pen, x, y, way, long * (1.15 + chance() * 0.25), (chance() - 0.5) * 0.7, 0.23, d.leaf, chance);
}
export function flower(pen: Pen, x: number, y: number, r: number, colour: string) {
  bloom(pen, x, y, r * 1.12, colour, settled(x, y));
}

// A gold bead with hairs, as scribes scattered wherever there was space.
function bead(pen: Pen, x: number, y: number, r: number, d: Dress) {
  pen.strokeStyle = d.ink;
  pen.lineWidth = r * 0.22;
  pen.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + x;
    pen.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    pen.lineTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9);
  }
  pen.stroke();
  pen.beginPath();
  pen.arc(x, y, r, 0, 7);
  pen.fillStyle = d.gold;
  pen.fill();
}

// One curl of vine about (x, y): round from `from`, then on inward to a flower.
// `spin` is which way it goes.
function curl(pen: Pen, x: number, y: number, r: number, from: number, spin: number, d: Dress, chance: Random, round = Math.PI) {
  const inward = Math.PI * (1.75 + chance() * 0.6);
  const wobble = chance() * 0.09;
  const at = (a: number) => {
    const far = a < round ? r : r * (1 - ((a - round) / inward) ** 0.85 * 0.72);
    const loose = 1 - wobble * Math.sin(a * 1.5) ** 2;
    return [x + Math.cos(from + spin * a) * far * loose, y + Math.sin(from + spin * a) * far * loose] as const;
  };
  pen.lineCap = 'round';
  pen.strokeStyle = d.stem;
  const steps = 44;
  for (let i = 0; i < steps; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / steps) * (round + inward));
    pen.lineWidth = r * (0.085 - 0.05 * Math.max(0, (a - round) / inward));
    pen.beginPath();
    pen.moveTo(...at(a));
    pen.lineTo(...at(b));
    pen.stroke();
  }
  let out = 1;
  for (let a = 0.45 + chance() * 0.3; a < round + inward * 0.86; a += 0.62 + chance() * 0.2, out = -out) {
    const [u, v] = at(a);
    const small = a < round ? 1 : 1 - 0.45 * ((a - round) / inward);
    const heading = from + spin * a + (spin * Math.PI) / 2;
    const outward = from + spin * a;
    const way = heading + (out > 0 ? 1 : -1) * 0.85 * Math.sign(Math.sin(outward - heading));
    if (a > round && out < 0) continue; // no room within
    leaf(pen, u, v, way, r * (0.36 + chance() * 0.1) * small, d);
  }
  flower(pen, x, y, r * 0.36, d.flowers[chance() < 0.65 ? 0 : 1]);
}

// A run of vine from one place toward another, curling to this side and to that.
export function vine(pen: Pen, x: number, y: number, way: number, long: number, wide: number, d: Dress, chance: Random, side = 1) {
  const n = Math.max(1, Math.round(long / wide));
  const r = Math.min(long / n / 2, wide / 2) * 0.8;
  const step = long / n;
  pen.save();
  pen.translate(x, y);
  pen.rotate(way);
  pen.scale(step / (2 * r), 1);
  for (let i = 0; i < n; i++) {
    const spin = i % 2 ? -side : side;
    curl(pen, (2 * i + 1) * r, 0, r, Math.PI, spin, d, chance);
  }
  pen.restore();
  for (let i = 0; i <= n; i++)
    for (const s of [-1, 1]) {
      if (chance() < 0.35) continue;
      const [u, v] = [i * step + (chance() - 0.5) * r * 0.4, s * wide * (0.36 + chance() * 0.1)];
      bead(pen, x + Math.cos(way) * u - Math.sin(way) * v, y + Math.sin(way) * u + Math.cos(way) * v, Math.max(0.7, r * 0.07), d);
    }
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

// A leaf as a painter lays one in: bending, its edge not quite even, one half in
// the light and the other in shade.
function blade(pen: Pen, x: number, y: number, way: number, long: number, bend: number, broad: number, tones: string[], chance: Random) {
  const n = 12;
  const rib = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [t * long, bend * long * t * t, Math.atan2(2 * bend * t, 1)];
  });
  const edge = (side: number) => {
    const wave = chance() * 6;
    return rib.map(([u, v, a], i) => {
      const t = i / n;
      const w = side * long * broad * Math.sin(Math.PI * t ** 0.72) * (1 + 0.09 * Math.sin(t * 17 + wave)) * (side * bend > 0 ? 0.85 : 1.1);
      return [u - Math.sin(a) * w, v + Math.cos(a) * w];
    });
  };
  pen.save();
  pen.translate(x, y);
  pen.rotate(way);
  for (const [k, side] of [-1, 1].entries()) {
    pen.beginPath();
    rib.forEach(([u, v]) => pen.lineTo(u, v));
    edge(side).reverse().forEach(([u, v]) => pen.lineTo(u, v));
    pen.closePath();
    pen.fillStyle = tones[k];
    pen.fill();
  }
  pen.strokeStyle = tones[2];
  pen.lineWidth = Math.max(0.3, long * 0.022);
  pen.beginPath();
  rib.slice(0, -1).forEach(([u, v]) => pen.lineTo(u, v));
  if (long > 9)
    for (let i = 2; i < n - 2; i += 2)
      for (const side of [-1, 1]) {
        const [u, v, a] = rib[i];
        const w = long * broad * Math.sin(Math.PI * (i / n) ** 0.72) * 0.7;
        pen.moveTo(u, v);
        pen.lineTo(u + Math.cos(a + side * 0.85) * w, v + Math.sin(a + side * 0.85) * w);
      }
  pen.globalAlpha = 0.6;
  pen.stroke();
  pen.restore();
}

// An open flower, its petals laid one over another and no two alike.
function bloom(pen: Pen, x: number, y: number, r: number, colour: string, chance: Random) {
  const [deep, pale] = [mix(colour, '#3a1408', 0.42), mix(colour, '#fff4dc', 0.55)];
  const petals = 5 + Math.floor(chance() * 2);
  pen.save();
  pen.translate(x, y);
  pen.rotate(chance() * 6);
  for (const [size, turn] of [[1, 0], [0.66, 0.5]])
    for (let i = 0; i < petals; i++) {
      const long = r * size * (0.88 + chance() * 0.2);
      const half = long * (0.5 + chance() * 0.12);
      const dent = 0.86 + chance() * 0.1;
      pen.save();
      pen.rotate(((i + turn + (chance() - 0.5) * 0.24) * 2 * Math.PI) / petals);
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.bezierCurveTo(long * 0.2, -half * 0.8, long * 0.7, -half * 1.35, long * 0.98, -half * 0.45);
      pen.quadraticCurveTo(long * 1.02, -half * 0.1, long * dent, half * 0.04);
      pen.quadraticCurveTo(long * 1.04, half * 0.2, long * 0.96, half * 0.55);
      pen.bezierCurveTo(long * 0.66, half * 1.3, long * 0.2, half * 0.75, 0, 0);
      const wash = pen.createRadialGradient(0, 0, long * 0.08, long * 0.1, -half * 0.2, long);
      wash.addColorStop(0, deep);
      wash.addColorStop(0.45, colour);
      wash.addColorStop(1, pale);
      pen.fillStyle = wash;
      pen.fill();
      pen.strokeStyle = deep;
      pen.lineWidth = Math.max(0.25, r * 0.022);
      pen.globalAlpha = 0.55;
      pen.stroke();
      pen.beginPath();
      for (const v of [-0.4, -0.1, 0.25]) {
        pen.moveTo(long * 0.3, half * v * 0.5);
        pen.quadraticCurveTo(long * 0.55, half * v, long * (0.68 + chance() * 0.12), half * v * 1.1);
      }
      pen.stroke();
      pen.restore();
    }
  pen.fillStyle = mix(colour, '#f3d98a', 0.75);
  for (let i = 0; i < 13; i++) {
    const [a, far] = [i * 2.4, r * 0.052 * Math.sqrt(i) * (0.85 + chance() * 0.3)];
    pen.beginPath();
    pen.arc(Math.cos(a) * far, Math.sin(a) * far, r * 0.042, 0, 7);
    pen.fill();
  }
  pen.restore();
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
  const tendril = (a: number, out: number, long: number) => {
    const [u, v] = at(a);
    let way = heading(a) + out * 0.5;
    let [p, q] = [u, v];
    const n = 30;
    pen.strokeStyle = stem;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      way += out * (0.015 + 0.34 * t ** 2.6);
      const next = [p + (Math.cos(way) * long) / n, q + (Math.sin(way) * long) / n];
      pen.lineWidth = r * (0.0085 - 0.006 * t);
      pen.beginPath();
      pen.moveTo(p, q);
      pen.lineTo(next[0], next[1]);
      pen.stroke();
      [p, q] = next;
    }
  };
  const bud = (a: number, out: number, size: number, colour: string) => {
    const [u, v] = at(a);
    const way = heading(a) + out * (0.5 + chance() * 0.25);
    const [p, q] = [u + Math.cos(way) * size * 1.5, v + Math.sin(way) * size * 1.5];
    pen.strokeStyle = stem;
    pen.lineWidth = r * 0.008;
    pen.beginPath();
    pen.moveTo(u, v);
    pen.quadraticCurveTo(u + Math.cos(way - out * 0.5) * size, v + Math.sin(way - out * 0.5) * size, p, q);
    pen.stroke();
    const petal = [mix(colour, '#fff4dc', 0.4), colour, mix(colour, '#3a1408', 0.4)];
    for (const off of [-0.3, 0.3, 0]) blade(pen, p, q, way + off, size * (off ? 1.15 : 1.35), off * 0.3, 0.27, petal, chance);
    for (const off of [-0.55, 0.55]) blade(pen, p, q, way + off, size * 0.75, -off * 0.6, 0.16, leaves[0], chance);
  };
  for (const [a, out] of [[27, 1], [58, -1], [66, 1]]) if (chance() < 0.8) tendril(a * deg, out * side, room(a * deg) * 5.5);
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
  bud((29 + chance() * 3) * deg, chance() < 0.5 ? 1 : -1, r * 0.04, d.flowers[1]);
  bud((59 + chance() * 4) * deg, chance() < 0.5 ? 1 : -1, r * 0.042, d.flowers[1]);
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
    flourished(pen, l, t, box, 0, 0, { letter: gold, fine: mix(ground, inks.paper, 0.4), second: inks.gold, ground: wash, edge: gold }, which, chance);
    return;
  }
  const [letter, fine] = tint ?? [[inks.red, blue], [blue, inks.red], [mix(inks.green, inks.ink, 0.2), inks.red]][Math.floor(chance() * 3)];
  flourished(pen, l, t, box, down, up, { letter, fine, second: letter }, which, chance);
}

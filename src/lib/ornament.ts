// What a painter adds when the scribe has done: gold, vines, wreaths and initials.
import { capital } from './hand';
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

export type Dress = { leaf: string | CanvasGradient; vein: string; flowers: string[]; gold: string | CanvasGradient; stem: string; ink: string; ivy: boolean };
export function dress(pen: Pen, inks: Inks, chance: Random, long: number): Dress {
  const gold = gild(pen, inks.gold, 0, 0, long);
  const ivy = chance() < 0.4;
  const flowers = [[inks.red, inks.rose], [inks.blue, inks.red], [inks.rose, inks.blue], [inks.red, inks.gold]][Math.floor(chance() * 4)];
  return { leaf: ivy ? gold : inks.green, vein: mix(inks.green, inks.paper, 0.45), flowers, gold, stem: ivy ? inks.ink : mix(inks.green, inks.ink, 0.45), ink: inks.ink, ivy };
}

function leaf(pen: Pen, x: number, y: number, way: number, long: number, d: Dress) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(way);
  pen.scale(long, long);
  pen.beginPath();
  pen.moveTo(0, 0);
  if (d.ivy) {
    pen.bezierCurveTo(0.05, -0.55, 0.35, -0.6, 0.42, -0.26);
    pen.bezierCurveTo(0.6, -0.32, 0.8, -0.12, 1.05, 0);
    pen.bezierCurveTo(0.8, 0.12, 0.6, 0.32, 0.42, 0.26);
    pen.bezierCurveTo(0.35, 0.6, 0.05, 0.55, 0, 0);
  } else {
    pen.bezierCurveTo(0.2, -0.5, 0.75, -0.42, 1.25, 0.08);
    pen.bezierCurveTo(0.8, 0.3, 0.3, 0.34, 0, 0);
  }
  pen.fillStyle = d.leaf;
  pen.fill();
  pen.lineWidth = 0.055;
  pen.strokeStyle = d.ivy ? d.ink : d.stem;
  pen.stroke();
  if (!d.ivy) {
    pen.beginPath();
    pen.moveTo(0.1, 0);
    pen.quadraticCurveTo(0.6, -0.12, 1.05, 0.05);
    pen.strokeStyle = d.vein;
    pen.stroke();
  }
  pen.restore();
}

export function flower(pen: Pen, x: number, y: number, r: number, colour: string, d: Dress, petals = 5) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(x + y);
  pen.lineWidth = r * 0.07;
  for (let i = 0; i < petals; i++) {
    pen.rotate((2 * Math.PI) / petals);
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.bezierCurveTo(r * 0.25, -r * 0.62, r * 0.95, -r * 0.6, r * 0.9, 0);
    pen.bezierCurveTo(r * 0.95, r * 0.6, r * 0.25, r * 0.62, 0, 0);
    const wash = pen.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    wash.addColorStop(0, mix(colour, '#3a1408', 0.35));
    wash.addColorStop(0.55, colour);
    wash.addColorStop(1, mix(colour, '#fff4dc', 0.5));
    pen.fillStyle = wash;
    pen.fill();
    pen.strokeStyle = mix(colour, '#3a1408', 0.5);
    pen.stroke();
  }
  pen.beginPath();
  pen.arc(0, 0, r * 0.24, 0, 7);
  pen.fillStyle = d.gold;
  pen.fill();
  pen.strokeStyle = d.ink;
  pen.stroke();
  pen.restore();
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
  const at = (a: number) => {
    const far = a < round ? r : r * (1 - ((a - round) / inward) ** 0.85 * 0.72);
    return [x + Math.cos(from + spin * a) * far, y + Math.sin(from + spin * a) * far] as const;
  };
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
  flower(pen, x, y, r * 0.36, d.flowers[chance() < 0.65 ? 0 : 1], d, chance() < 0.8 ? 5 : 6);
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
  for (const [a, size] of [[Math.PI / 2, 0.115], [Math.PI / 2 - 0.2, 0.075], [Math.PI / 2 + 0.2, 0.075], [-Math.PI / 2, 0.07]]) flower(pen, x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93, r * size, d.flowers[size > 0.1 ? 0 : 1], d);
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
      flower(pen, cx, cy, w * 0.024, d.flowers[0], d, 4);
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
  pen.fillStyle = mix(chance() < 0.5 ? inks.green : inks.blue, inks.paper, 0.12);
  pen.fill(corners);
  pen.clip(corners);
  const pale: Dress = { ...d, leaf: d.gold, ivy: true, stem: inks.paper, ink: mix(inks.ink, inks.green, 0.3) };
  for (const s of [-1, 1]) curl(pen, x + s * r * 0.79, t + 7 + r * 0.2, r * 0.2, s > 0 ? Math.PI : 0, s, pale, chance);
  for (const s of [-1, 1]) curl(pen, x + s * r * 0.93, t + 7 + r * 0.55, r * 0.09, -Math.PI / 2, -s, pale, chance);
  for (const s of [-1, 1]) curl(pen, x + s * r * 0.42, t + 7 + r * 0.055, r * 0.07, 0, s, pale, chance);
  pen.restore();
  pen.strokeStyle = d.gold;
  pen.lineWidth = 2.2;
  pen.stroke(round);
  pen.strokeStyle = inks.ink;
  pen.lineWidth = 0.4;
  outline(1.8);
  pen.stroke();
}

// The painted initial: gold leaf, a deep ground with a vine on it, and one great
// letter that the vine grows through.
export function initial(pen: Pen, l: number, t: number, box: number, inks: Inks, d: Dress, chance: Random) {
  const ground = [inks.red, inks.green, inks.blue, inks.green][Math.floor(chance() * 4)];
  const u = box / 100;
  pen.fillStyle = gild(pen, inks.gold, l, t, box);
  pen.fillRect(l, t, box, box);
  pen.strokeStyle = mix(inks.gold, '#4a2a08', 0.6);
  pen.lineWidth = u;
  pen.strokeRect(l, t, box, box);
  const wash = pen.createRadialGradient(l + box * 0.5, t + box * 0.42, box * 0.05, l + box / 2, t + box / 2, box * 0.7);
  wash.addColorStop(0, mix(ground, inks.paper, 0.12));
  wash.addColorStop(1, mix(ground, '#101408', 0.34));
  const [il, it, side] = [l + 6 * u, t + 6 * u, 88 * u];
  pen.save();
  pen.beginPath();
  pen.rect(il, it, side, side);
  pen.fillStyle = wash;
  pen.fill();
  pen.stroke();
  pen.clip();
  const pale: Dress = { ...d, leaf: mix(ground, inks.paper, 0.42), vein: ground, stem: mix(ground, inks.paper, 0.6), ink: mix(ground, '#101408', 0.4), ivy: false, flowers: [inks.gold, inks.paper] };
  const s = chance() < 0.5 ? 1 : -1;
  curl(pen, l + (50 + 21 * s) * u, t + 28 * u, 20 * u, s > 0 ? Math.PI : 0, s, pale, chance);
  curl(pen, l + (50 - 21 * s) * u, t + 28 * u, 17 * u, s > 0 ? 0 : Math.PI, -s, pale, chance);
  curl(pen, l + (50 - 21 * s) * u, t + 71 * u, 20 * u, s > 0 ? 0 : Math.PI, s, pale, chance);
  curl(pen, l + (50 + 21 * s) * u, t + 71 * u, 18 * u, s > 0 ? Math.PI : 0, -s, pale, chance);
  pen.restore();
  const which = chance();
  const [x, y, size] = [l + box / 2, t + box / 2, 56 * u];
  pen.save();
  pen.lineCap = pen.lineJoin = 'round';
  // An edge of the ground's own dark, so it stands clear of the vine.
  pen.strokeStyle = mix(ground, '#101408', 0.5);
  capital(pen, x + 0.8 * u, y + 1.2 * u, size, which, 0.35);
  pen.strokeStyle = mix(inks.paper, '#ffffff', 0.3);
  capital(pen, x, y, size, which, 0.235);
  pen.restore();
}

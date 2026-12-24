// How the book's plants are painted: leaves, flowers, buds and tendrils, laid in one
// at a time, and the climbing stem that carries them round a page.
type Random = () => number;
type Pen = CanvasRenderingContext2D;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a: string, b: string, part: number) => {
  const [p, q] = [rgb(a), rgb(b)];
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * part).toString(16).padStart(2, '0')).join('')}`;
};

// A leaf as a painter lays one in: bending, its edge not quite even, one half in
// the light and the other in shade.
export function blade(pen: Pen, x: number, y: number, way: number, long: number, bend: number, broad: number, tones: string[], chance: Random) {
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
export function bloom(pen: Pen, x: number, y: number, r: number, colour: string, chance: Random) {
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

// A bud on its own short stalk, not quite open.
export function bud(pen: Pen, x: number, y: number, way: number, out: number, size: number, colour: string, stem: string, green: string[], chance: Random) {
  const [p, q] = [x + Math.cos(way) * size * 1.5, y + Math.sin(way) * size * 1.5];
  pen.strokeStyle = stem;
  pen.lineWidth = size * 0.2;
  pen.beginPath();
  pen.moveTo(x, y);
  pen.quadraticCurveTo(x + Math.cos(way - out * 0.5) * size, y + Math.sin(way - out * 0.5) * size, p, q);
  pen.stroke();
  const petal = [mix(colour, '#fff4dc', 0.4), colour, mix(colour, '#3a1408', 0.4)];
  for (const off of [-0.3, 0.3, 0]) blade(pen, p, q, way + off, size * (off ? 1.15 : 1.35), off * 0.3, 0.27, petal, chance);
  for (const off of [-0.55, 0.55]) blade(pen, p, q, way + off, size * 0.75, -off * 0.6, 0.16, green, chance);
}

// A line that sets out straight and winds up on itself.
export function tendril(pen: Pen, x: number, y: number, way: number, out: number, long: number, broad: number, stem: string) {
  const n = 30;
  let [p, q] = [x, y];
  pen.strokeStyle = stem;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    way += out * (0.015 + 0.34 * t ** 2.6);
    const next = [p + (Math.cos(way) * long) / n, q + (Math.sin(way) * long) / n];
    pen.lineWidth = broad * (1 - 0.7 * t);
    pen.beginPath();
    pen.moveTo(p, q);
    pen.lineTo(next[0], next[1]);
    pen.stroke();
    [p, q] = next;
  }
}

export type Growth = { stem: string; leaves: string[][]; flowers: string[] };
// A stem that climbs from (x, y), leaning to this side and that, with something
// growing into every hollow it leaves.
export function climb(pen: Pen, x: number, y: number, way: number, long: number, wide: number, { stem, leaves, flowers }: Growth, chance: Random, side = 1) {
  const n = Math.max(1, Math.round(long / (wide * 0.92)));
  const sway = Array.from({ length: n }, (_, i) => (i % 2 ? -side : side) * wide * (0.17 + chance() * 0.1));
  const at = (k: number): [number, number] => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(k)));
    return [(k / n) * long, sway[i] * Math.sin((k - i) * Math.PI)];
  };
  const heading = (k: number) => {
    const [[a, b], [c, d]] = [at(Math.max(0, k - 0.05)), at(Math.min(n, k + 0.05))];
    return Math.atan2(d - b, c - a);
  };
  const any = () => leaves[Math.floor(chance() * leaves.length)];
  pen.save();
  pen.translate(x, y);
  pen.rotate(way);
  pen.lineCap = pen.lineJoin = 'round';
  for (let i = 0; i < n; i++) if (chance() < 0.45) tendril(pen, ...at(i + 0.75), heading(i + 0.75) + Math.sign(sway[i]) * 0.5, Math.sign(sway[i]) * (chance() < 0.5 ? 1 : -1), wide * 0.62, wide * 0.022, stem);
  pen.strokeStyle = stem;
  const steps = n * 14;
  for (let i = 0; i < steps; i++) {
    pen.lineWidth = wide * (0.05 - 0.022 * (i / steps));
    pen.beginPath();
    pen.moveTo(...at((i / steps) * n));
    pen.lineTo(...at(((i + 1) / steps) * n));
    pen.stroke();
  }
  for (let i = 0; i < n; i++) {
    const s = Math.sign(sway[i]);
    // Leaves on the outside of the bend, the largest at the middle of it.
    for (const k of [0.16, 0.46, 0.8]) {
      if (chance() < 0.12) continue;
      const spot = i + k + (chance() - 0.5) * 0.12;
      blade(pen, ...at(spot), heading(spot) + s * (0.5 + chance() * 0.4), wide * (0.19 + 0.08 * Math.sin(k * Math.PI) + chance() * 0.05), -s * (0.1 + chance() * 0.35), 0.2 + chance() * 0.05, any(), chance);
    }
    // In the hollow, on a stalk of its own.
    const from = at(i + 0.04);
    const lean = heading(i + 0.04);
    const spot: [number, number] = [((i + 0.52 + (chance() - 0.5) * 0.1) / n) * long, -s * wide * (0.13 + chance() * 0.05)];
    pen.strokeStyle = stem;
    pen.lineWidth = wide * 0.028;
    pen.beginPath();
    pen.moveTo(...from);
    pen.quadraticCurveTo(from[0] + (Math.cos(lean) - 0.4) * wide * 0.25, spot[1] * 0.9, ...spot);
    pen.stroke();
    const colour = flowers[chance() < 0.65 ? 0 : 1];
    const kind = chance();
    const back = -s * Math.PI * 0.5;
    if (kind < 0.66) {
      const r = wide * (kind < 0.42 ? 0.185 : 0.14);
      for (const off of [-0.9, 0.1, 1.05]) blade(pen, ...spot, back + off + (chance() - 0.5) * 0.3, r * 1.75, (chance() - 0.5) * 0.5, 0.21, any(), chance);
      bloom(pen, ...spot, r, colour, chance);
    } else {
      // Or two buds, one behind the other.
      for (const [off, size] of [[-0.55, 0.085], [0.45, 0.1]]) bud(pen, spot[0] - wide * 0.12, spot[1] * 0.8, back * 0.45 + off, 1, wide * size, colour, stem, any(), chance);
      blade(pen, spot[0] - wide * 0.1, spot[1] * 0.8, back + 0.5, wide * 0.2, 0.2, 0.2, any(), chance);
    }
  }
  pen.restore();
}

// Stems that come in from the edges of a square and wind up inside it, to go behind
// something else.
export function thicket(pen: Pen, l: number, t: number, box: number, { stem, leaves, flowers }: Growth, chance: Random) {
  pen.save();
  pen.beginPath();
  pen.rect(l, t, box, box);
  pen.clip();
  pen.lineCap = 'round';
  const turn = chance() < 0.5 ? 1 : -1;
  for (let i = 0; i < 4; i++) {
    // One from each side, all turning the same way.
    const edge = (i * Math.PI) / 2;
    const slip = (chance() - 0.5) * 0.2 + turn * 0.2;
    let [x, y] = [l + box * (0.5 + 0.5 * Math.cos(edge) - slip * Math.sin(edge)), t + box * (0.5 + 0.5 * Math.sin(edge) + slip * Math.cos(edge))];
    let way = edge + Math.PI - turn * 0.95;
    const steps = 46;
    const long = box * (1.02 + chance() * 0.12);
    let out = 1;
    const hung: [number, number, number, number, number][] = [];
    for (let k = 0; k < steps; k++) {
      const f = k / steps;
      const next = [x + (Math.cos(way) * long) / steps, y + (Math.sin(way) * long) / steps];
      pen.strokeStyle = stem;
      pen.lineWidth = box * (0.016 - 0.008 * f);
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(next[0], next[1]);
      pen.stroke();
      [x, y] = next;
      way += turn * (0.05 + 0.24 * f ** 1.5);
      if (k % 5 === 2 && k < steps - 5) {
        hung.push([x, y, way + out * (0.6 + chance() * 0.35), box * (0.135 - 0.05 * f + chance() * 0.03), -out * 0.3]);
        out = -out;
      }
    }
    for (const [u, v, a, size, bend] of hung) blade(pen, u, v, a, size, bend, 0.23, leaves[Math.floor(chance() * leaves.length)], chance);
    bloom(pen, x, y, box * 0.062, flowers[i % 2], chance);
  }
  pen.restore();
}

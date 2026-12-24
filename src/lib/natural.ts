// Plates of living things, skies and fractals. Each fills a square from -1 to 1,
// and may run a little above and below it.
type Random = () => number;
type Point = [number, number];
export type Inks = { ink: string; red: string; gold: string; green: string; blue: string; paper: string };
export type Sky = { stars: [x: number, y: number, brightness: number][]; lines: [number, number][] }[];
export type Plate = (top: CanvasRenderingContext2D, chance: Random, inks: Inks, sky: Sky) => void;

const TAU = 2 * Math.PI;
const rgb = (c: string) => (c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g)!.map(Number));
const mix = (a: string, b: string, t: number) => {
  const [p, q] = [rgb(a), rgb(b)];
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(' ')})`;
};
const pick = <T>(chance: Random, list: readonly T[]) => list[Math.floor(chance() * list.length)];
const dot = (top: CanvasRenderingContext2D, x: number, y: number, r: number, paint: string, squash = 1, turn = 0) => {
  top.fillStyle = paint;
  top.beginPath();
  top.ellipse(x, y, r, r * squash, turn, 0, 7);
  top.fill();
};

// A closed curve through some points.
function smooth(p: Point[]) {
  const path = new Path2D();
  const at = (i: number) => p[(i + p.length) % p.length];
  path.moveTo(...p[0]);
  p.forEach((_, i) => {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    path.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  });
  path.closePath();
  return path;
}

// ---------- a fern: every frond is made of fronds
const fern: Plate = (top, chance, { ink, green, gold }) => {
  const [pairs, open, round, narrow] = [15 + Math.floor(chance() * 7), 1.02 + chance() * 0.3, 0.3 + chance() * 0.2, 0.34 + chance() * 0.14];
  const fine = top.lineWidth;
  const frond = (x: number, y: number, way: number, long: number, bend: number, level: number) => {
    const count = level ? pairs : Math.max(4, Math.round(long * 30));
    const spine: Point[] = [[x, y]];
    let [px, py, turn] = [x, y, way];
    for (let i = 1; i <= count; i++) {
      turn += (bend / count) * (0.4 + (1.6 * i) / count);
      px += (Math.cos(turn) * long) / count;
      py += (Math.sin(turn) * long) / count;
      spine.push([px, py]);
      const u = i / count;
      // Longest a third of the way up, and gone at the tip.
      const reach = long * (level ? narrow : 0.115) * Math.min(1, u * 3.2 + 0.25) * (1 - u) ** 0.8;
      if (level && u < 0.12) continue;
      for (const side of [-1, 1]) {
        const out = turn + side * open * (1 - u * 0.35);
        if (level) frond(px, py, out, reach + 0.012, -side * 0.35, level - 1);
        else {
          const r = Math.max(Math.min(reach, 0.075), 0.006);
          dot(top, px + Math.cos(out) * r * 0.55, py + Math.sin(out) * r * 0.55, r * 0.62, side > 0 ? green : mix(green, gold, 0.35), round, out);
        }
      }
    }
    top.strokeStyle = ink;
    top.lineWidth = level ? fine * 1.8 : fine * 0.7;
    top.beginPath();
    spine.forEach((p) => top.lineTo(...p));
    top.stroke();
  };
  const lean = (chance() - 0.5) * 0.5;
  frond(-lean * 0.7, 1.2, -Math.PI / 2 - lean * 0.5, 2.35, lean * 2.2, 1);
};

// ---------- butterflies and moths, by their wings
type Kind = { fore: Point[]; hind: Point[]; paint: (inks: Inks) => { base: string; second: string; edge: string; spots: string; veins: number; border: number }; marks?: ('eyes' | 'bands' | 'stripes' | 'dots')[]; feathered?: boolean };
const kinds: Record<string, Kind> = {
  monarch: {
    fore: [[0.03, -0.12], [0.35, -0.5], [0.78, -0.72], [0.97, -0.66], [0.9, -0.42], [0.72, -0.16], [0.5, 0.02], [0.04, 0.02]],
    hind: [[0.04, 0], [0.45, 0], [0.72, 0.1], [0.74, 0.36], [0.56, 0.6], [0.3, 0.66], [0.12, 0.45], [0.03, 0.15]],
    paint: ({ ink, red, gold, paper }) => ({ base: mix(gold, red, 0.45), second: gold, edge: ink, spots: paper, veins: 2.6, border: 0.15 }), marks: ['dots'],
  },
  swallowtail: {
    fore: [[0.03, -0.12], [0.4, -0.5], [0.85, -0.7], [0.98, -0.6], [0.82, -0.3], [0.6, -0.02], [0.04, 0.02]],
    hind: [[0.04, 0], [0.5, 0], [0.66, 0.2], [0.6, 0.42], [0.5, 0.52], [0.54, 0.82], [0.47, 0.88], [0.4, 0.6], [0.22, 0.58], [0.06, 0.3]],
    paint: ({ ink, gold, paper }) => ({ base: mix(gold, paper, 0.35), second: gold, edge: ink, spots: mix(gold, paper, 0.35), veins: 1.3, border: 0.13 }), marks: ['stripes', 'dots', 'eyes'],
  },
  morpho: {
    fore: [[0.03, -0.12], [0.35, -0.52], [0.75, -0.7], [0.93, -0.6], [0.84, -0.3], [0.82, -0.02], [0.5, 0.1], [0.04, 0.04]],
    hind: [[0.04, 0.02], [0.5, 0.06], [0.8, 0.18], [0.8, 0.46], [0.6, 0.7], [0.32, 0.7], [0.1, 0.5]],
    paint: ({ ink, blue, paper }) => ({ base: mix(blue, paper, 0.15), second: mix(blue, paper, 0.45), edge: ink, spots: paper, veins: 0.9, border: 0.17 }), marks: ['dots'],
  },
  longwing: {
    fore: [[0.03, -0.1], [0.5, -0.42], [0.9, -0.5], [1, -0.38], [0.85, -0.18], [0.5, -0.02], [0.04, 0.02]],
    hind: [[0.04, 0], [0.4, 0], [0.62, 0.12], [0.56, 0.34], [0.34, 0.42], [0.1, 0.28]],
    paint: ({ ink, red, gold }) => ({ base: mix(ink, red, 0.12), second: red, edge: ink, spots: gold, veins: 0.6, border: 0.05 }), marks: ['bands'],
  },
  luna: {
    fore: [[0.03, -0.1], [0.4, -0.42], [0.85, -0.45], [0.95, -0.3], [0.7, -0.1], [0.45, 0.06], [0.04, 0.04]],
    hind: [[0.04, 0.02], [0.42, 0.06], [0.55, 0.25], [0.42, 0.5], [0.36, 0.78], [0.46, 1.02], [0.38, 1.1], [0.26, 0.82], [0.2, 0.5], [0.06, 0.3]],
    paint: ({ green, gold, paper, red }) => ({ base: mix(green, paper, 0.42), second: gold, edge: mix(red, green, 0.4), spots: paper, veins: 0.9, border: 0.03 }), marks: ['eyes'], feathered: true,
  },
  owl: {
    fore: [[0.03, -0.12], [0.35, -0.48], [0.72, -0.62], [0.9, -0.54], [0.84, -0.28], [0.8, 0], [0.5, 0.1], [0.04, 0.04]],
    hind: [[0.04, 0.02], [0.5, 0.06], [0.82, 0.16], [0.86, 0.42], [0.68, 0.68], [0.36, 0.72], [0.1, 0.5]],
    paint: ({ ink, gold, paper, red }) => ({ base: mix(mix(gold, ink, 0.3), paper, 0.2), second: mix(gold, red, 0.4), edge: mix(ink, gold, 0.2), spots: gold, veins: 0.9, border: 0.1 }), marks: ['eyes'],
  },
  glasswing: {
    fore: [[0.03, -0.1], [0.42, -0.46], [0.86, -0.6], [0.96, -0.48], [0.8, -0.22], [0.52, 0], [0.04, 0.02]],
    hind: [[0.04, 0], [0.42, 0.02], [0.64, 0.16], [0.6, 0.4], [0.38, 0.52], [0.1, 0.34]],
    paint: ({ ink, blue, paper, red }) => ({ base: mix(blue, paper, 0.86), second: paper, edge: mix(red, ink, 0.45), spots: paper, veins: 1.5, border: 0.1 }),
  },
};

function butterfly(top: CanvasRenderingContext2D, chance: Random, inks: Inks, name: string, x: number, y: number, size: number) {
  const { fore, hind, paint, marks = [], feathered } = kinds[name];
  const { ink, gold, red, blue, paper } = inks;
  const { base, second, edge, spots, veins, border } = paint(inks);
  const [wide, tall] = [0.94 + chance() * 0.12, 0.94 + chance() * 0.12];
  const fine = top.lineWidth / size;
  const eye = (ex: number, ey: number, r: number) => {
    for (const [k, c] of [[1, ink], [0.82, gold], [0.6, ink], [0.36, name === 'swallowtail' ? red : blue], [0.16, paper]] as const) dot(top, ex, ey, r * k, c);
  };
  for (const side of [-1, 1]) {
    top.save();
    top.translate(x, y);
    top.scale(size * side * wide, size * tall);
    for (const [outline, isFore] of [[hind, false], [fore, true]] as const) {
      const wing = smooth(outline);
      top.save();
      top.clip(wing);
      top.fillStyle = base;
      top.fillRect(0, -1.2, 1.3, 2.5);
      const root: Point = [0.02, isFore ? -0.04 : 0.06];
      const mid = isFore ? [0.45, -0.3] : [0.36, 0.28];
      if (marks.includes('bands')) {
        top.strokeStyle = isFore ? second : spots;
        top.lineWidth = isFore ? 0.15 : 0.07;
        top.beginPath();
        if (isFore) top.moveTo(0.52, -0.6), top.quadraticCurveTo(0.62, -0.3, 0.52, 0.1);
        else top.moveTo(0, 0.13), top.quadraticCurveTo(0.35, 0.12, 0.7, 0.3);
        top.stroke();
        if (isFore) dot(top, 0.82, -0.38, 0.06, spots, 0.6, -0.5), dot(top, 0.3, -0.2, 0.09, spots, 0.3, -0.7);
      } else {
        // A paler heart to each wing.
        const glow = top.createRadialGradient(mid[0], mid[1], 0, mid[0], mid[1], 0.42);
        glow.addColorStop(0, second);
        glow.addColorStop(1, base);
        top.fillStyle = glow;
        top.globalAlpha = 0.65;
        top.fillRect(0, -1.2, 1.3, 2.5);
        top.globalAlpha = 1;
      }
      // The engraver's lines, out from the root, and then the veins.
      const rim = outline.slice(1, -1);
      const along = (t: number): Point => {
        const f = t * (rim.length - 1);
        const i = Math.min(rim.length - 2, Math.floor(f));
        return [rim[i][0] + (rim[i + 1][0] - rim[i][0]) * (f - i), rim[i][1] + (rim[i + 1][1] - rim[i][1]) * (f - i)];
      };
      const ray = (t: number, from: number) => {
        const [a, b] = along(t);
        const [c, d] = [root[0] + (a - root[0]) * 0.55, root[1] + (b - root[1]) * 0.55 - (isFore ? 0.05 : -0.02)];
        top.beginPath();
        top.moveTo(root[0] + (a - root[0]) * from, root[1] + (b - root[1]) * from);
        top.quadraticCurveTo(c, d, a * 1.05, b * 1.05);
        top.stroke();
      };
      top.strokeStyle = ink;
      top.globalAlpha = 0.4;
      top.lineWidth = fine * 0.55;
      for (let i = 0; i <= 44; i++) ray(i / 44, 0.12 + 0.5 * ((i * 7) % 5) / 5);
      top.globalAlpha = 1;
      top.strokeStyle = edge;
      top.lineWidth = fine * veins;
      const cells = isFore ? 8 : 7;
      for (let i = 1; i < cells; i++) ray(i / cells, 0.05);
      if (marks.includes('stripes') && isFore)
        for (let i = 0; i < 4; i++) {
          top.strokeStyle = edge;
          top.lineWidth = 0.07 - i * 0.008;
          top.beginPath();
          top.moveTo(0.2 + i * 0.13, -0.75);
          top.lineTo(0.15 + i * 0.12, -0.16 + i * 0.01 + (i % 2 ? 0 : 0.2));
          top.stroke();
        }
      // The border, and the spots that sit in it.
      top.strokeStyle = edge;
      top.lineWidth = border * 2 * (isFore ? 1 : 0.85);
      top.stroke(wing);
      if (marks.includes('dots'))
        for (let i = 0; i < cells * 2; i++) {
          const [a, b] = along(0.2 + (0.8 * (i + 0.5)) / (cells * 2));
          const pull = 1 - border * 0.62;
          dot(top, root[0] + (a - root[0]) * pull, root[1] + (b - root[1]) * pull, border * (0.12 + 0.07 * (i % 2)), spots);
        }
      if (marks.includes('eyes')) {
        if (name === 'swallowtail') !isFore && eye(0.33, 0.47, 0.055);
        else if (name === 'owl') isFore ? eye(0.68, -0.42, 0.045) : eye(0.46, 0.4, 0.15);
        else isFore ? eye(0.52, -0.22, 0.05) : eye(0.32, 0.26, 0.055);
      }
      top.restore();
      top.strokeStyle = ink;
      top.lineWidth = fine;
      top.stroke(wing);
    }
    // One antenna each: clubbed on a butterfly, a feather on a moth.
    top.strokeStyle = ink;
    top.lineWidth = fine * 1.1;
    top.beginPath();
    top.moveTo(0.012, -0.2);
    top.quadraticCurveTo(0.06, -0.4, 0.2, feathered ? -0.42 : -0.52);
    top.stroke();
    if (feathered)
      for (let i = 1; i < 9; i++) {
        const [a, b] = [0.03 + i * 0.019, -0.25 - 0.17 * Math.sin((i / 9) * 1.5)];
        top.beginPath();
        top.moveTo(a - 0.03, b - 0.05);
        top.lineTo(a, b);
        top.lineTo(a + 0.045, b + 0.02);
        top.stroke();
      }
    else dot(top, 0.2, -0.52, 0.016, ink);
    top.restore();
  }
  top.save();
  top.translate(x, y);
  top.scale(size, size);
  const fur = mix(ink, gold, name === 'luna' ? 0.7 : 0.25);
  dot(top, 0, 0.17, 0.2, fur, 0.2, Math.PI / 2);
  dot(top, 0, -0.06, 0.1, fur, 0.62, Math.PI / 2);
  dot(top, 0, -0.18, 0.042, ink);
  top.strokeStyle = mix(fur, paper, 0.45);
  top.lineWidth = fine * 0.9;
  for (let i = 0; i < 7; i++) {
    top.beginPath();
    top.arc(0, 0.03 + i * 0.045, 0.034 - i * 0.0028, 0.3, Math.PI - 0.3);
    top.stroke();
  }
  top.restore();
}
const single: Plate = (top, chance, inks) => butterfly(top, chance, inks, pick(chance, Object.keys(kinds)), 0, 0, 0.94);
const cabinet: Plate = (top, chance, inks) => {
  const names = Object.keys(kinds).map((n) => [chance(), n] as const).sort((a, b) => a[0] - b[0]);
  names.slice(0, 6).forEach(([, name], i) => butterfly(top, chance, inks, name, i % 2 ? 0.5 : -0.5, [-0.78, 0, 0.78][i >> 1], 0.43));
};

// ---------- a constellation, as it really is, in the manner of an old atlas
const stars: Plate = (top, chance, { ink, red, gold, blue }, sky) => {
  if (!sky.length) return;
  const { stars, lines } = pick(chance, sky);
  const fine = top.lineWidth;
  top.strokeStyle = blue;
  top.lineWidth = fine * 0.5;
  // Hours and degrees, meeting somewhere above or below.
  const pole = (chance() < 0.5 ? -1 : 1) * (2.4 + chance() * 2);
  top.save();
  top.beginPath();
  top.rect(-1, -1.24, 2, 2.48);
  top.clip();
  for (let r = 0.4; r < 7; r += 0.42) {
    top.beginPath();
    top.arc(0, pole, r, 0, 7);
    top.stroke();
  }
  for (let i = 0; i < 48; i++) {
    top.beginPath();
    top.moveTo(0, pole);
    top.lineTo(Math.cos((i * TAU) / 48) * 8, pole + Math.sin((i * TAU) / 48) * 8);
    top.stroke();
  }
  top.restore();
  top.strokeStyle = gold;
  top.lineWidth = fine * 2;
  for (const [a, b] of lines) {
    const [[x, y], [u, v]] = [stars[a], stars[b]];
    const [dx, dy] = [u - x, v - y];
    const gap = Math.min(0.4, 0.05 / (Math.hypot(dx, dy) || 1));
    top.beginPath();
    top.moveTo(x + dx * gap, y + dy * gap);
    top.lineTo(u - dx * gap, v - dy * gap);
    top.stroke();
  }
  for (const [x, y, bright] of stars) {
    const r = 0.018 + 0.062 * bright;
    const points = bright > 0.55 ? 8 : bright > 0.25 ? 6 : 5;
    top.fillStyle = bright > 0.7 ? red : ink;
    top.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const [a, far] = [(i * Math.PI) / points - Math.PI / 2, i % 2 ? r * 0.42 : r];
      top.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
    }
    top.fill();
  }
};

// ---------- a snow crystal: one arm, six times
const snow: Plate = (top, chance, { ink, blue, paper }) => {
  const fine = top.lineWidth;
  const count = 6 + Math.floor(chance() * 4);
  const branches = Array.from({ length: count }, (_, i) => {
    const u = (i + 1) / (count + 1);
    return { u: 0.2 + 0.72 * u, long: (0.1 + chance() * 0.3) * (1 - u * 0.55), twigs: Math.floor(chance() * 5), plate: chance() < 0.25 };
  });
  const heart = 0.1 + chance() * 0.14;
  const hexagon = (r: number, turn = 0) => {
    top.beginPath();
    for (let i = 0; i < 6; i++) top.lineTo(Math.cos((i * TAU) / 6 + turn) * r, Math.sin((i * TAU) / 6 + turn) * r);
    top.closePath();
  };
  for (let arm = 0; arm < 6; arm++) {
    top.save();
    top.rotate((arm * TAU) / 6 - Math.PI / 2);
    for (const [wide, paint] of [[7, ink], [4.6, mix(blue, paper, 0.55)], [1, ink]] as const) {
      top.strokeStyle = paint;
      top.lineWidth = fine * wide;
      top.beginPath();
      top.moveTo(heart, 0);
      top.lineTo(0.95, 0);
      top.stroke();
      for (const { u, long, twigs, plate } of branches)
        for (const side of [-1, 1]) {
          const [c, s] = [0.5, side * 0.866];
          top.lineWidth = fine * wide * 0.72;
          top.beginPath();
          top.moveTo(u, 0);
          top.lineTo(u + c * long, s * long);
          for (let k = 1; k <= twigs; k++) {
            const [t, l] = [k / (twigs + 1), long * 0.36 * (1 - k / (twigs + 2))];
            const [x, y] = [u + c * long * t, s * long * t];
            top.moveTo(x, y);
            top.lineTo(x + l, y);
            top.moveTo(x, y);
            top.lineTo(x - l * 0.5, y + side * l * 0.866);
          }
          top.stroke();
          if (plate && wide !== 4.6) {
            top.save();
            top.translate(u + c * long, s * long);
            hexagon(0.035);
            top.fillStyle = mix(blue, paper, 0.55);
            top.fill();
            top.lineWidth = fine;
            top.stroke();
            top.restore();
          }
        }
    }
    top.restore();
  }
  for (let r = heart; r > 0.03; r -= 0.035) {
    hexagon(r, Math.PI / 6);
    top.fillStyle = mix(blue, paper, 0.55);
    if (r === heart) top.fill();
    top.strokeStyle = ink;
    top.lineWidth = fine;
    top.stroke();
  }
};

// ---------- a peacock's feather
const feather: Plate = (top, chance, { ink, green, gold, blue, red }) => {
  const fine = top.lineWidth;
  const sway = (chance() - 0.5) * 0.7;
  const at = (t: number): Point => [sway * (t * t - 0.4), 1.22 - t * 1.72];
  for (const side of [-1, 1])
    for (let i = 0; i < 130; i++) {
      const t = 0.1 + (0.98 * i) / 130;
      const [x, y] = at(Math.min(t, 1));
      const spread = 0.12 + 0.62 * Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.62) ** 1.6;
      const lift = 0.3 + 0.5 * t + 0.1 * Math.sin(i * 2.4);
      const long = spread * (0.86 + chance() * 0.2);
      top.strokeStyle = i % 5 === 0 ? gold : i % 7 === 0 ? ink : mix(green, i % 2 ? blue : gold, 0.2);
      top.lineWidth = fine * (0.8 + t * 0.5);
      top.beginPath();
      top.moveTo(x, y);
      top.quadraticCurveTo(x + side * long * 0.5, y - lift * 0.18, x + side * long, y - lift * long * 1.15);
      top.stroke();
    }
  top.strokeStyle = ink;
  for (let i = 0; i < 40; i++) {
    top.lineWidth = fine * (3.4 - i * 0.06);
    top.beginPath();
    top.moveTo(...at(i / 40));
    top.lineTo(...at((i + 1.2) / 40));
    top.stroke();
  }
  const [ex, ey] = at(1);
  for (const [r, paint, down] of [[0.34, mix(gold, green, 0.45), 0], [0.29, gold, 0.01], [0.235, mix(red, gold, 0.4), 0.02], [0.17, green, 0.035], [0.115, blue, 0.05]] as const) {
    dot(top, ex, ey + down, r * 1.16, paint, 0.84, Math.PI / 2);
    top.strokeStyle = ink;
    top.lineWidth = fine * 0.7;
    top.stroke();
  }
  const heart = new Path2D();
  heart.moveTo(ex, ey + 0.13);
  heart.bezierCurveTo(ex - 0.14, ey + 0.08, ex - 0.07, ey - 0.05, ex, ey + 0.02);
  heart.bezierCurveTo(ex + 0.07, ey - 0.05, ex + 0.14, ey + 0.08, ex, ey + 0.13);
  top.fillStyle = ink;
  top.fill(heart);
  // Barbs over the eye, so it is a feather and not a target.
  top.globalAlpha = 0.35;
  top.lineWidth = fine * 0.6;
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU;
    top.beginPath();
    top.moveTo(ex + Math.cos(a) * 0.13, ey + 0.04 + Math.sin(a) * 0.15);
    top.lineTo(ex + Math.cos(a) * 0.28, ey + Math.sin(a) * 0.38);
    top.stroke();
  }
  top.globalAlpha = 1;
};

// ---------- circles in the gaps between circles, for ever
const circles: Plate = (top, chance, { ink, red, gold, green, blue, paper }) => {
  type Circle = [k: number, x: number, y: number]; // curvature, and the middle times the curvature
  const fine = top.lineWidth;
  const r = 0.34 + chance() * 0.32;
  const [a, b]: Circle[] = [[1 / r, (r - 1) / r, 0], [1 / (1 - r), r / (1 - r), 0]];
  const outer: Circle = [-1, 0, 0];
  // Three circles that touch have two that touch them all; the sum of the pair is simple.
  const across = (p: Circle, q: Circle, s: Circle, not: Circle) => p.map((v, i) => 2 * (v + q[i] + s[i]) - not[i]) as Circle;
  const c: Circle = [a[0] + b[0] - 1, a[1] + b[1], 2];
  const paints = [red, gold, green, blue, ink];
  const offset = Math.floor(chance() * 5);
  top.save();
  top.rotate(chance() * TAU);
  const show = ([k, x, y]: Circle, level: number) => {
    const size = 1 / Math.abs(k);
    if (k > 0) {
      dot(top, x / k, y / k, size, level > 1 && size < 0.035 ? ink : mix(paints[(level + offset) % 5], paper, 0.25));
      for (let ring = 0.78; ring > 0.1 && size > 0.07; ring -= 0.055 / (size * 3)) {
        top.strokeStyle = paper;
        top.lineWidth = fine * 0.8;
        top.beginPath();
        top.arc(x / k, y / k, size * ring, 0, 7);
        top.stroke();
      }
    }
    top.strokeStyle = ink;
    top.lineWidth = fine * (level ? 0.8 : 1.4);
    top.beginPath();
    top.arc(x / k, y / k, size, 0, 7);
    top.stroke();
  };
  const fill = (p: Circle, q: Circle, s: Circle, not: Circle, level: number) => {
    const next = across(p, q, s, not);
    if (next[0] > 95 || level > 9) return;
    show(next, level);
    fill(p, q, next, s, level + 1);
    fill(p, s, next, q, level + 1);
    fill(q, s, next, p, level + 1);
  };
  show(outer, 0);
  for (const one of [a, b, c]) show(one, 0);
  fill(a, b, outer, c, 1);
  fill(a, b, c, outer, 1);
  fill(a, c, outer, b, 1);
  fill(b, c, outer, a, 1);
  top.restore();
};

// ---------- a Julia set, in contours, like the map of an island
const island: Plate = (top, chance, { ink, red, gold, green, blue }) => {
  const [cx, cy] = pick(chance, [[-0.4, 0.6], [0.285, 0.01], [-0.8, 0.156], [-0.7269, 0.1889], [-0.123, 0.745], [-0.835, -0.2321], [0.355, 0.355], [-0.162, 1.04]] as const);
  const m = top.getTransform();
  const scale = Math.hypot(m.a, m.b);
  const [w, h] = [Math.round(scale * 2), Math.round(scale * 2.44)];
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [w, h];
  const pen = canvas.getContext('2d')!;
  const picture = pen.createImageData(w, h);
  const turn = chance() * TAU;
  const [tc, ts] = [Math.cos(turn), Math.sin(turn)];
  const deep = new Float32Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [u, v] = [(i / w - 0.5) * 3.15, ((j - h / 2) / w) * 3.15];
      let [x, y] = [u * tc - v * ts, u * ts + v * tc];
      let n = 0;
      while (n < 90 && x * x + y * y < 400) {
        [x, y] = [x * x - y * y + cx, 2 * x * y + cy];
        n++;
      }
      deep[j * w + i] = n >= 90 ? -1 : n - Math.log2(Math.log(x * x + y * y) / Math.log(400));
    }
  const washes = [blue, mix(blue, green, 0.5), green, gold, mix(gold, red, 0.5), red].map(rgb);
  const line = rgb(ink);
  for (let j = 1; j < h - 1; j++)
    for (let i = 1; i < w - 1; i++) {
      const k = j * w + i;
      const here = deep[k];
      const run = Math.max(Math.abs(deep[k + 1] - here), Math.abs(deep[k + w] - here));
      const level = here < 0 ? 0 : here;
      const inside = here < 0;
      const near = Math.abs(level - Math.round(level));
      let dark = inside ? ((i + j) % Math.max(3, Math.round(scale / 60)) < Math.max(1, scale / 150) ? 0.85 : 0.12) : Math.max(0, Math.min(1, 1.15 - near / (run || 1e-6) / Math.max(1, scale / 260)));
      if (!inside && run > 0.9) dark = 1;
      const wash = washes[Math.min(5, Math.floor(level / 3))];
      const under = inside || level < 1.5 ? 0 : 0.34;
      const all = dark + under * (1 - dark);
      for (let c = 0; c < 3; c++) picture.data[k * 4 + c] = all ? (line[c] * dark + wash[c] * under * (1 - dark)) / all : 0;
      picture.data[k * 4 + 3] = all * 255;
    }
  pen.putImageData(picture, 0, 0);
  top.drawImage(canvas, -1, -1.22, 2, 2.44);
};

// ---------- a strip of paper folded in half twelve times, and opened
const dragon: Plate = (top, chance, { ink, red, gold, green, blue }) => {
  let [x, y, way] = [0, 0, 0];
  const p: Point[] = [[0, 0]];
  for (let i = 1; i <= 4096; i++) {
    x += [1, 0, -1, 0][way];
    y += [0, 1, 0, -1][way];
    p.push([x, y]);
    way = (way + ((((i & -i) << 1) & i) === 0 ? 1 : 3)) % 4;
  }
  const [xs, ys] = [0, 1].map((c) => p.map((q) => q[c]));
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const flat = x1 - x0 > y1 - y0;
  const scale = Math.min(2.4 / Math.max(x1 - x0, y1 - y0), 1.94 / Math.min(x1 - x0, y1 - y0));
  const to = ([a, b]: Point): Point => {
    const [u, v] = [(a - (x0 + x1) / 2) * scale, (b - (y0 + y1) / 2) * scale];
    return flat ? [v, u] : [u, v];
  };
  const paints = chance() < 0.5 ? [green, gold, red, ink] : [blue, green, gold, red];
  const fine = top.lineWidth;
  for (let part = 0; part < 4; part++) {
    top.beginPath();
    for (let i = part * 1024 + 1; i < Math.min(4096, (part + 1) * 1024 + 1); i++) {
      const [a, b, c] = [to(p[i - 1]), to(p[i]), to(p[i + 1])];
      top.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      top.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2);
    }
    top.strokeStyle = paints[part];
    top.lineWidth = Math.max(fine * 1.1, scale * 0.42);
    top.stroke();
  }
};

export const natural: Plate[] = [fern, fern, single, single, single, cabinet, stars, stars, snow, feather, circles, island, island, dragon];
// These still read when they are small, among the words.
export const small: Plate[] = [single, single, fern, snow, feather, stars];

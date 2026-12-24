// Great letters to open a page with, in the manner of pen-flourished initials: each
// swells from a hair to a full stroke and back, and fine lines curl about it.
import { thicket, type Growth } from './brush';
type Random = () => number;
type Pen = CanvasRenderingContext2D;
type Point = readonly [number, number];

// A stroke: four points of a curve in a unit square, then how broad it is at its
// start, its fullest and its end. A dot is a point and a size.
type Stroke = [Point, Point, Point, Point, number, number, number];
type Great = { strokes: Stroke[]; hairs?: [Point, Point, Point, Point][]; dots?: [number, number, number][]; turned?: boolean };
const stem = (x: number, top = 0.03, foot = 0.97, broad = 0.13): Stroke[] => [
  [[x, top], [x, top + 0.2], [x, 0.4], [x, 0.5], broad * 1.55, broad * 0.9, broad * 0.8],
  [[x, 0.5], [x, 0.6], [x, foot - 0.2], [x, foot], broad * 0.8, broad * 0.9, broad * 1.55],
];
const serif = (x: number, y: number, half = 0.15): [Point, Point, Point, Point] => [[x - half, y + (y > 0.5 ? 0.012 : -0.012)], [x - half / 3, y], [x + half / 3, y], [x + half, y + (y > 0.5 ? 0.012 : -0.012)]];
const letters: Great[] = [
  // a moon with a staff through it
  {
    strokes: [[[0.8, 0.2], [0.42, -0.16], [-0.12, 0.3], [0.1, 0.72], 0.03, 0.25, 0.14], [[0.1, 0.72], [0.24, 1.04], [0.66, 1.06], [0.88, 0.74], 0.14, 0.09, 0.015], ...stem(0.54, 0.02, 0.98, 0.075)],
    hairs: [serif(0.54, 0.01, 0.1), serif(0.54, 0.99, 0.1)],
    dots: [[0.815, 0.225, 0.052]],
  },
  // two bowls back to back on a stem
  {
    strokes: [...stem(0.5, 0.02, 0.98, 0.1), [[0.48, 0.2], [0.2, 0.06], [-0.02, 0.3], [0.04, 0.54], 0.02, 0.17, 0.2], [[0.04, 0.54], [0.09, 0.78], [0.3, 0.86], [0.48, 0.76], 0.2, 0.12, 0.02], [[0.52, 0.2], [0.8, 0.06], [1.02, 0.3], [0.96, 0.54], 0.02, 0.17, 0.2], [[0.96, 0.54], [0.91, 0.78], [0.7, 0.86], [0.52, 0.76], 0.2, 0.12, 0.02]],
    hairs: [serif(0.5, 0.01, 0.14), serif(0.5, 0.99, 0.14)],
  },
  // a cup on a stem
  {
    strokes: [...stem(0.5, 0.03, 0.97, 0.1), [[0.1, 0.06], [0.0, 0.34], [0.08, 0.66], [0.48, 0.68], 0.05, 0.2, 0.02], [[0.9, 0.06], [1.0, 0.34], [0.92, 0.66], [0.52, 0.68], 0.05, 0.2, 0.02]],
    hairs: [serif(0.5, 0.98, 0.16), [[0.0, 0.1], [0.05, 0.03], [0.12, 0.03], [0.22, 0.07]], [[1.0, 0.1], [0.95, 0.03], [0.88, 0.03], [0.78, 0.07]]],
    dots: [[0.5, 0.0, 0.04]],
  },
  // an arch, and what stands under it
  {
    strokes: [[[0.14, 0.95], [-0.02, 0.6], [0.02, 0.1], [0.46, 0.05], 0.05, 0.23, 0.05], [[0.46, 0.05], [0.94, 0.02], [1.02, 0.55], [0.84, 0.95], 0.05, 0.23, 0.05], [[0.48, 0.28], [0.38, 0.5], [0.4, 0.7], [0.5, 0.96], 0.02, 0.13, 0.02]],
    hairs: [[[0.0, 0.93], [0.08, 0.99], [0.2, 0.99], [0.3, 0.9]], [[1.0, 0.93], [0.9, 0.99], [0.8, 0.99], [0.7, 0.9]]],
    dots: [[0.48, 0.24, 0.045]],
  },
  // a river
  {
    strokes: [[[0.86, 0.22], [0.66, -0.08], [0.12, -0.02], [0.18, 0.3], 0.02, 0.07, 0.13], [[0.18, 0.3], [0.24, 0.56], [0.84, 0.42], [0.86, 0.72], 0.13, 0.24, 0.13], [[0.86, 0.72], [0.86, 1.06], [0.3, 1.06], [0.12, 0.76], 0.13, 0.07, 0.02]],
    hairs: [[[0.3, 0.6], [0.4, 0.68], [0.5, 0.62], [0.52, 0.54]], [[0.72, 0.36], [0.62, 0.3], [0.54, 0.34], [0.5, 0.44]]],
    turned: true,
    dots: [[0.845, 0.24, 0.055], [0.135, 0.745, 0.055]],
  },
  // two boughs that cross and make a loop
  {
    strokes: [[[0.06, 0.08], [0.36, 0.0], [0.6, 0.4], [0.66, 0.72], 0.02, 0.2, 0.12], [[0.66, 0.72], [0.7, 1.04], [0.3, 1.06], [0.32, 0.78], 0.12, 0.06, 0.05], [[0.32, 0.78], [0.36, 0.48], [0.7, 0.36], [0.94, 0.04], 0.05, 0.09, 0.02]],
    hairs: [[[0.0, 0.2], [0.02, 0.08], [0.1, 0.04], [0.2, 0.08]]],
    dots: [[0.93, 0.07, 0.05]],
  },
  // a shell
  {
    strokes: [[[0.52, 0.52], [0.4, 0.36], [0.26, 0.6], [0.44, 0.7], 0.02, 0.05, 0.05], [[0.44, 0.7], [0.7, 0.8], [0.84, 0.36], [0.56, 0.2], 0.05, 0.1, 0.08], [[0.56, 0.2], [0.22, 0.02], [-0.06, 0.4], [0.1, 0.72], 0.08, 0.23, 0.14], [[0.1, 0.72], [0.24, 1.02], [0.72, 1.04], [1.0, 0.78], 0.14, 0.1, 0.015]],
    dots: [[0.52, 0.53, 0.05]],
    turned: true,
  },
];

const along = ([a, b, c, d]: readonly Point[], t: number): Point => {
  const u = 1 - t;
  const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
  return [at(0), at(1)];
};
// The parts of a letter, each a shape to fill, in a square of the given size.
function shape(which: number, l: number, t: number, size: number) {
  const parts: Path2D[] = [];
  const { strokes, hairs = [], dots = [], turned } = letters[which];
  const ribbon = (curve: readonly Point[], from: number, full: number, to: number) => {
    const n = 28;
    const [one, two]: Point[][] = [[], []];
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const [x, y] = along(curve, k);
      const [x0, y0] = along(curve, Math.max(0, k - 0.01));
      const [x1, y1] = along(curve, Math.min(1, k + 0.01));
      const long = Math.hypot(x1 - x0, y1 - y0) || 1;
      const swell = Math.sin(Math.PI * k) ** 1.4;
      const ends = from + (to - from) * k * k * (3 - 2 * k);
      const half = (ends + (full - ends) * swell) / 2;
      one.push([x - ((y1 - y0) / long) * half, y + ((x1 - x0) / long) * half]);
      two.push([x + ((y1 - y0) / long) * half, y - ((x1 - x0) / long) * half]);
    }
    const edge = new Path2D();
    [...one, ...two.reverse()].forEach(([x, y]) => edge.lineTo(l + (turned ? 1 - x : x) * size, t + y * size));
    edge.closePath();
    parts.push(edge);
  };
  for (const [a, b, c, d, from, full, to] of strokes) ribbon([a, b, c, d], from, full, to);
  for (const curve of hairs) ribbon(curve, 0.022, 0.03, 0.022);
  for (const [x, y, r] of dots) {
    const dot = new Path2D();
    dot.arc(l + (turned ? 1 - x : x) * size, t + y * size, r * size, 0, 7);
    parts.push(dot);
  }
  return parts;
}

// A hairline that winds up at its end, with buds inside the curl.
function tendril(pen: Pen, x: number, y: number, r: number, from: number, spin: number, turns = 1.6) {
  pen.beginPath();
  for (let i = 0; i <= 50; i++) {
    const k = i / 50;
    const far = r * (1 - k * 0.86);
    const a = from + spin * k * turns * 2 * Math.PI;
    pen.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
  }
  pen.stroke();
  pen.beginPath();
  pen.arc(x, y, r * 0.12, 0, 7);
  pen.fill();
}

type Style = { letter: string | CanvasGradient; fine: string; second: string; ground?: string | CanvasGradient; edge?: string | CanvasGradient; growth?: Growth };
// `down` is how far below the letter the longest tail may reach, `up` how far above.
export function flourished(pen: Pen, l: number, t: number, box: number, down: number, up: number, style: Style, which: number, chance: Random) {
  const hair = Math.max(0.42, box / 130);
  const great = shape(which, l + box * 0.15, t + box * 0.13, box * 0.7);
  pen.save();
  pen.lineCap = pen.lineJoin = 'round';
  if (style.ground) {
    pen.fillStyle = style.ground;
    pen.fillRect(l, t, box, box);
  }
  if (style.growth) thicket(pen, l, t, box, style.growth, chance);
  // Fiddleheads, packed as close as they will go in the space the letter leaves.
  pen.strokeStyle = pen.fillStyle = style.fine;
  const m = pen.getTransform();
  const clear = (x: number, y: number, r: number) => {
    for (let i = 0; i < 9; i++) {
      const [u, v] = [x + (i && Math.cos(i * 0.785) * r), y + (i && Math.sin(i * 0.785) * r)];
      if (great.some((part) => pen.isPointInPath(part, m.a * u + m.e, m.d * v + m.f))) return false;
    }
    return true;
  };
  const placed: [number, number, number][] = [];
  if (!style.growth) for (const [size, tries] of [[0.088, 160], [0.064, 260], [0.044, 420], [0.029, 700], [0.013, 500]]) {
    const r = box * size;
    pen.lineWidth = hair * (size > 0.05 ? 1 : 0.85);
    for (let i = 0; i < tries; i++) {
      const [x, y] = [l, t].map((from) => from + box * 0.05 + r + chance() * (box * 0.9 - 2 * r));
      if (placed.some(([u, v, s]) => Math.hypot(u - x, v - y) < r + s + hair * 0.9) || !clear(x, y, r + box * 0.018)) continue;
      placed.push([x, y, r]);
      if (size > 0.02) tendril(pen, x, y, r, chance() * 7, chance() < 0.5 ? 1 : -1, size > 0.05 ? 2 : 1.5);
      else {
        pen.beginPath();
        pen.arc(x, y, r * 0.6, 0, 7);
        pen.fill();
      }
    }
  }

  if (style.edge) {
    pen.strokeStyle = style.edge;
    pen.lineWidth = box * 0.028;
    pen.strokeRect(l, t, box, box);
    pen.strokeStyle = style.fine;
    pen.lineWidth = hair * 0.8;
    pen.strokeRect(l + box * 0.032, t + box * 0.032, box * 0.936, box * 0.936);
  } else {
    // No frame but the pen's own: two lines, and a row of pearls down the side.
    pen.strokeStyle = pen.fillStyle = style.fine;
    pen.lineWidth = hair;
    for (const inset of [0, 0.03]) pen.strokeRect(l + box * inset, t + box * inset, box * (1 - 2 * inset), box * (1 - 2 * inset));
    const pearls = 13;
    for (let i = 0; i < pearls; i++) {
      const y = t + ((i + 0.5) / pearls) * box;
      const r = box / pearls / 2;
      pen.strokeStyle = i % 2 ? style.fine : style.second;
      pen.beginPath();
      pen.arc(l - hair, y, r * 0.92, Math.PI / 2, -Math.PI / 2);
      pen.stroke();
    }
    // The tails: long, slow lines that leave together and part.
    const tail = (y: number, way: number, long: number, out: number, sway: number, colour: string, curl: number) => {
      pen.strokeStyle = pen.fillStyle = colour;
      pen.lineWidth = hair;
      const x = l - box * 0.125 - out;
      pen.beginPath();
      pen.moveTo(l - hair, y);
      pen.bezierCurveTo(x - sway, y + way * long * 0.18, x + sway * 1.1, y + way * long * 0.55, x - sway * 0.2, y + way * (long - curl));
      pen.stroke();
      // It ends in a curl, turned to whichever side has room.
      const side = sway > 0 ? -1 : 1;
      tendril(pen, x - sway * 0.2 + side * curl, y + way * (long - curl), curl, side > 0 ? Math.PI : 0, -side * way, 1.5);
      for (const k of [0.32, 0.5, 0.68]) {
        const u = 1 - k;
        const px = u * u * u * (l - hair) + 3 * u * u * k * (x - sway) + 3 * u * k * k * (x + sway * 1.1) + k * k * k * (x - sway * 0.2);
        const py = y + way * (3 * u * u * k * long * 0.18 + 3 * u * k * k * long * 0.55 + k * k * k * (long - curl));
        pen.beginPath();
        pen.ellipse(px - side * box * 0.022, py, box * 0.009, box * 0.026, way * side * 0.5, 0, 7);
        pen.fill();
      }
    };
    const w = box * 0.05;
    if (down > box * 0.3) {
    tail(t + box, 1, down, w * 0.5, w * 0.8, style.fine, box * 0.055);
    tail(t + box * 0.97, 1, down * 0.74, w * 1.0, -w * 0.8, style.second, box * 0.05);
    tail(t + box * 0.94, 1, down * 0.45, w * 0.3, w * 0.5, style.fine, box * 0.042);
    }
    if (up > box * 0.1) {
      tail(t, -1, up, w * 0.4, w * 0.6, style.fine, Math.min(box * 0.05, up * 0.3));
      tail(t + box * 0.03, -1, up * 0.6, w * 0.8, -w * 0.4, style.second, Math.min(box * 0.04, up * 0.2));
    }
  }
  if (style.growth) {
    // Raised gold, with a dark line about it.
    pen.strokeStyle = '#1d1a0c';
    pen.lineWidth = box * 0.017;
    for (const part of great) pen.stroke(part);
  }
  pen.fillStyle = pen.strokeStyle = style.letter;
  pen.lineWidth = 0.7; // closes the joins
  for (const part of great) {
    pen.fill(part);
    pen.stroke(part);
  }
  pen.restore();
}
export const count = letters.length;

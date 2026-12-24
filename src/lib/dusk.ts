// A sky with the sun going down in it. Lengths are in heights of the picture, so
// that it keeps its proportions, and the sun lights whatever is near it.
type Colour = number[];
type Look = Record<'high' | 'upper' | 'mid' | 'low' | 'glow' | 'halo' | 'cloud' | 'shade' | 'crown' | 'sun', string>;
export type Sun = { x: number; y: number; r: number };

const rgb = (hex: string): Colour => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Smooth noise between 0 and 1, and several sizes of it laid together.
const table = new Float32Array(65536);
let seed = 77;
for (let i = 0; i < table.length; i++) table[i] = (seed = (seed * 16807) % 2147483647) / 2147483647;
function noise(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  let [f, g] = [x - i, y - j];
  f = f * f * f * (f * (f * 6 - 15) + 10);
  g = g * g * g * (g * (g * 6 - 15) + 10);
  const at = (a: number, b: number) => table[((a & 255) << 8) | (b & 255)];
  const top = at(i, j) + (at(i + 1, j) - at(i, j)) * f;
  const low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * f;
  return top + (low - top) * g;
}
function layers(x: number, y: number, n: number) {
  let [sum, size, all] = [0, 1, 0];
  for (let k = 0; k < n; k++) {
    sum += noise(x, y) * size;
    all += size;
    size *= 0.52;
    [x, y] = [x * 1.93 + y * 0.31 + 17.3, y * 2.03 - x * 0.11 + 9.1];
  }
  return sum / all;
}

const drift = (u: number, v: number) => {
  const bend = noise(u * 1.7 + 4, v * 3 + 8) - 0.5;
  const room = smooth(-0.04, 0.06, v) * (1 - smooth(0.3, 0.5, v));
  return smooth(0.56, 0.78, layers(u * 1.9 + bend * 1.1, v * 7.6 + bend * 1.6, 6) * (0.62 + 0.42 * room)) * room;
};
const bar = (u: number, v: number, line: number) => smooth(0.55, 0.74, layers(u * 0.95 + 31, v * 27, 4)) * smooth(0.42, 0.62, v) * (1 - smooth(line - 0.03, line, v));

// A few slim ones drawn across the sun itself: how far along it, how far up, how
// long and how thick.
const veils = [[-0.075, -0.013, 0.2, 0.0052], [0.09, 0.006, 0.17, 0.0042], [0.02, -0.031, 0.1, 0.0026]];
const veil = (dx: number, dy: number, u: number) =>
  veils.reduce((most, [x, y, long, thick]) => {
    const t = Math.abs(dx - x) / long;
    if (t >= 1) return most;
    const off = Math.abs(dy - y - (noise(u * 9, y * 90) - 0.5) * 0.007) / (thick * (1 - t * t) * (0.7 + 0.6 * noise(u * 14, 3)));
    return Math.max(most, (1 - smooth(0.45, 1.15, off)) * smooth(1, 0.55, t));
  }, 0);

// Paints the top of the picture, down to the line where the land starts.
export function dusk(pen: CanvasRenderingContext2D, w: number, h: number, line: number, sun: Sun, look: Look) {
  const c = Object.fromEntries(Object.entries(look).map(([k, v]) => [k, rgb(v)])) as Record<keyof Look, Colour>;
  const grain = Math.max(1, w / 820);
  const [cols, rows] = [Math.round(w / grain), Math.round((line * h) / grain)];
  const sheet = () => {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [cols, rows];
    return canvas;
  };
  const [air, clouds] = [sheet(), sheet()];
  const [under, over] = [air, clouds].map((one) => one.getContext('2d')!.createImageData(cols, rows));
  const stops = [[0, c.high], [0.24, c.upper], [0.52, c.mid], [0.8, c.low], [1, c.glow]] as [number, Colour][];
  for (let j = 0; j < rows; j++) {
    const v = (j / rows) * line;
    const n = Math.max(1, stops.findIndex(([at]) => at >= j / rows));
    const [[from, one], [to, two]] = [stops[n - 1], stops[n]];
    const part = (j / rows - from) / (to - from);
    for (let i = 0; i < cols; i++) {
      const o = (j * cols + i) * 4;
      const u = ((i / cols) * w) / h;
      const [dx, dy] = [u - sun.x, v - sun.y];
      const far = Math.hypot(dx, dy);
      // Close about the sun, and wide along the horizon.
      const near = Math.exp(-Math.max(0, far - sun.r) / 0.055) * 0.62;
      const wide = Math.exp(-((dx / 0.46) ** 2) - (dy / 0.2) ** 2) * 0.62;
      const warm = 1 - (1 - near) * (1 - wide);
      const speck = (table[(i * 31 + j * 977) & 65535] - 0.5) * 2.4; // so no bands show
      for (let k = 0; k < 3; k++) {
        const base = one[k] + (two[k] - one[k]) * part;
        under.data[o + k] = base + (c.halo[k] - base) * warm + speck;
      }
      under.data[o + 3] = 255;

      const puff = drift(u, v);
      const strip = Math.max(bar(u, v, line), veil(dx, dy, u));
      const cover = 1 - (1 - puff * 0.88) * (1 - strip * 0.6);
      if (cover < 0.004) continue;
      // The side that faces the sun catches it.
      const facing = puff ? puff - drift(u - (dx / far) * 0.03, v - (dy / far) * 0.022) : 0;
      const lit = Math.max(0, Math.min(1, 0.52 + facing * 1.25 - puff * 0.16));
      const sunny = Math.exp(-far / 0.42);
      for (let k = 0; k < 3; k++) {
        const light = c.cloud[k] + (c.low[k] * 0.45 + c.halo[k] * 0.55 - c.cloud[k]) * Math.min(1, sunny * 1.7);
        const heap = c.shade[k] + (light - c.shade[k]) * lit;
        const streak = c.glow[k] + (c.halo[k] - c.glow[k]) * smooth(0.3, 0.06, far) * 0.35;
        const share = puff / (puff + strip || 1);
        over.data[o + k] = streak + (heap - streak) * share + speck;
      }
      over.data[o + 3] = cover * 255;
    }
  }
  air.getContext('2d')!.putImageData(under, 0, 0);
  clouds.getContext('2d')!.putImageData(over, 0, 0);
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(air, 0, 0, w, line * h);
  // The disc reddens as it goes down into the thick of the air.
  const [x, y, r] = [sun.x * h, sun.y * h, sun.r * h];
  const face = pen.createLinearGradient(0, y - r, 0, y + r * 0.85);
  face.addColorStop(0, look.crown);
  face.addColorStop(1, look.sun);
  pen.fillStyle = face;
  pen.beginPath();
  pen.arc(x, y, r, 0, 7);
  pen.fill();
  pen.drawImage(clouds, 0, 0, w, line * h);
}

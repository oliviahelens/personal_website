// Pages for a book that has no first or last one and never shows the same one
// twice: an unknown script, a number that follows from nothing, and now and then
// a small clumsy drawing.
type Stroke = [number, number][];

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
    return [...parts].join('');
  });
})();

const ring = (x: number, y: number, r: number, squash = 1, from = 0, to = 1): Stroke =>
  Array.from({ length: 13 }, (_, i) => {
    const a = (from + ((to - from) * i) / 12) * 2 * Math.PI;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r * squash];
  });
const spiral: Stroke = Array.from({ length: 30 }, (_, i) => [0.42 + Math.cos(i / 2.2) * (0.02 + i * 0.0095), 0.5 + Math.sin(i / 2.2) * (0.02 + i * 0.0095)]);
const drawings: Stroke[][] = [
  // an anchor
  [ring(0.5, 0.14, 0.07), [[0.5, 0.21], [0.5, 0.9]], [[0.32, 0.32], [0.68, 0.32]], [[0.15, 0.62], [0.24, 0.8], [0.5, 0.91], [0.76, 0.8], [0.85, 0.62]], [[0.08, 0.7], [0.15, 0.61], [0.24, 0.68]], [[0.76, 0.68], [0.85, 0.61], [0.92, 0.7]]],
  // a mask
  [[[0.2, 0.2], [0.5, 0.12], [0.8, 0.2], [0.8, 0.55], [0.5, 0.92], [0.2, 0.55], [0.2, 0.2]], ring(0.37, 0.4, 0.07, 0.6), ring(0.63, 0.4, 0.07, 0.6), [[0.5, 0.42], [0.45, 0.6], [0.52, 0.61]], [[0.38, 0.72], [0.5, 0.76], [0.62, 0.72]], [[0.29, 0.3], [0.37, 0.27], [0.44, 0.31]], [[0.56, 0.31], [0.63, 0.27], [0.71, 0.3]]],
  // a key
  [ring(0.24, 0.5, 0.14), ring(0.24, 0.5, 0.06), [[0.38, 0.5], [0.9, 0.5]], [[0.74, 0.5], [0.74, 0.64], [0.79, 0.64]], [[0.87, 0.5], [0.87, 0.67], [0.92, 0.67]]],
  // a ship
  [[[0.12, 0.66], [0.24, 0.84], [0.74, 0.84], [0.88, 0.64], [0.12, 0.66]], [[0.5, 0.65], [0.5, 0.1]], [[0.53, 0.16], [0.78, 0.38], [0.76, 0.56], [0.53, 0.56]], [[0.46, 0.2], [0.26, 0.55], [0.46, 0.56]], [[0.04, 0.93], [0.2, 0.89], [0.36, 0.94], [0.54, 0.9], [0.72, 0.94], [0.96, 0.9]]],
  // an eye
  [[[0.08, 0.5], [0.28, 0.33], [0.5, 0.28], [0.72, 0.33], [0.92, 0.5], [0.72, 0.66], [0.5, 0.7], [0.28, 0.66], [0.08, 0.5]], ring(0.5, 0.49, 0.15), ring(0.5, 0.49, 0.05), [[0.2, 0.3], [0.14, 0.2]], [[0.38, 0.23], [0.35, 0.11]], [[0.62, 0.23], [0.65, 0.11]], [[0.8, 0.3], [0.86, 0.2]]],
  // a snail
  [spiral, [[0.12, 0.8], [0.5, 0.82], [0.76, 0.76], [0.8, 0.5], [0.88, 0.42]], [[0.88, 0.42], [0.95, 0.5], [0.88, 0.7], [0.76, 0.83], [0.12, 0.8]], [[0.87, 0.42], [0.84, 0.27]], [[0.92, 0.44], [0.98, 0.3]]],
  // a moth
  [[[0.5, 0.26], [0.47, 0.5], [0.5, 0.8], [0.53, 0.5], [0.5, 0.26]], [[0.48, 0.38], [0.24, 0.16], [0.06, 0.24], [0.14, 0.5], [0.47, 0.55]], [[0.52, 0.38], [0.76, 0.16], [0.94, 0.24], [0.86, 0.5], [0.53, 0.55]], [[0.46, 0.57], [0.22, 0.6], [0.26, 0.84], [0.48, 0.7]], [[0.54, 0.57], [0.78, 0.6], [0.74, 0.84], [0.52, 0.7]], ring(0.23, 0.35, 0.05), ring(0.77, 0.35, 0.05), [[0.49, 0.27], [0.42, 0.12], [0.36, 0.1]], [[0.51, 0.27], [0.58, 0.12], [0.64, 0.1]]],
  // a tower
  [[[0.3, 0.92], [0.36, 0.3], [0.64, 0.3], [0.7, 0.92], [0.3, 0.92]], [[0.3, 0.3], [0.5, 0.08], [0.7, 0.3], [0.3, 0.3]], [[0.45, 0.92], [0.46, 0.78], [0.5, 0.74], [0.54, 0.78], [0.55, 0.92]], ring(0.5, 0.45, 0.045, 1.4), ring(0.5, 0.61, 0.045, 1.4), [[0.06, 0.93], [0.94, 0.92]]],
  // a moon
  [ring(0.46, 0.5, 0.36, 1, 0.12, 0.88), [[0.72, 0.75], [0.56, 0.62], [0.52, 0.5], [0.56, 0.38], [0.72, 0.25]], ring(0.82, 0.5, 0.02), ring(0.86, 0.26, 0.02), [[0.3, 0.42], [0.36, 0.45], [0.41, 0.42]], [[0.3, 0.64], [0.38, 0.67], [0.45, 0.63]]],
];

const digits = (n: number) => String(1 + Math.floor(Math.random() * 9)) + Array.from({ length: n - 1 }, () => Math.floor(Math.random() * 10)).join('');
function folio(): [string, string] {
  if (Math.random() < 0.12) return [digits(1 + Math.floor(Math.random() * 3)), digits(1)];
  return [digits(1 + Math.floor(Math.random() ** 0.8 * 9)).replace(/\B(?=(\d{3})+$)/g, ','), ''];
}

export function page(canvas: HTMLCanvasElement, wide: number, tall: number, side: 'left' | 'right', ink: string, font: string) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  [canvas.width, canvas.height] = [Math.round(wide * dpr), Math.round(tall * dpr)];
  const top = canvas.getContext('2d')!;
  const chance = seeded(Math.floor(Math.random() * 2 ** 32));
  const between = (a: number, b: number) => a + chance() * (b - a);
  top.strokeStyle = top.fillStyle = ink;
  top.lineCap = top.lineJoin = 'round';

  const columns = wide > 230 ? 2 : 1;
  const size = Math.max(5.2, wide / 48); // a letter's height
  const margin = wide * 0.1;
  const gutter = wide * 0.06;
  const across = (wide - 2 * margin - gutter * (columns - 1)) / columns;
  const [head, foot] = [tall * 0.13, tall * 0.92];

  top.setTransform(dpr, 0, 0, dpr, 0, 0);
  const [base, power] = folio();
  const type = Math.max(11, wide * 0.042);
  top.font = `${type}px ${font}`;
  const long = top.measureText(base).width;
  const small = power ? type * 0.45 : 0;
  const x = side === 'left' ? margin : wide - margin - long - small;
  top.fillText(base, x, tall * 0.085);
  top.font = `${type * 0.68}px ${font}`;
  top.fillText(power, x + long + 1, tall * 0.085 - type * 0.38);

  // A drawing takes the middle of a column, and the text goes round it.
  const pictured = chance() < 0.22 ? Math.floor(chance() * columns) : -1;
  const picture = across * (columns === 1 ? 0.7 : 0.86);
  const above = between(head + size * 6, foot - picture - size * 6);

  const line = size * 2.15;
  for (let c = 0; c < columns; c++) {
    const left = margin + c * (across + gutter);
    let fresh = true; // starting a verse
    let lines = Math.floor(between(3, 9)); // lines until this one ends
    for (let y = head; y < foot; y += line) {
      if (c === pictured && y > above - line && y < above + picture + line * 0.6) continue;
      const last = --lines <= 0;
      const end = last ? across * between(0.3, 0.85) : across;
      let at = fresh ? size * 1.4 : 0;
      while (at < end - size * 0.8) {
        const word = Math.min(1 + Math.floor(chance() * 7), Math.floor((end - at) / (size * 0.92)));
        for (let i = 0; i < word; i++) {
          const letter = script[Math.floor(chance() ** 1.5 * script.length)];
          top.setTransform(dpr * size, 0, dpr * size * -0.08, dpr * size, dpr * (left + at), dpr * (y + chance() * 0.25));
          top.lineWidth = 0.13;
          top.globalAlpha = 0.72 + chance() * 0.2;
          top.stroke(new Path2D(letter));
          at += size * 0.92;
        }
        at += size * 0.75;
      }
      fresh = last;
      if (last) lines = Math.floor(between(3, 9));
    }
  }
  if (pictured < 0) return;
  // No two alike: the hand shakes, tilts, and sometimes has it backwards.
  top.globalAlpha = 0.9;
  const spot = margin + pictured * (across + gutter) + across / 2;
  top.setTransform(dpr, 0, 0, dpr, dpr * spot, dpr * (above + picture / 2));
  top.rotate(between(-0.12, 0.12));
  const scale = picture * between(0.85, 1);
  top.scale(chance() < 0.5 ? scale : -scale, scale * between(0.9, 1.08));
  top.lineWidth = 1.25 / scale;
  for (const stroke of drawings[Math.floor(chance() * drawings.length)]) {
    const p = stroke.map(([a, b]): [number, number] => [a - 0.5 + between(-0.013, 0.013), b - 0.5 + between(-0.013, 0.013)]);
    top.beginPath();
    top.moveTo(...p[0]);
    if (p.length < 6) p.slice(1).forEach((q) => top.lineTo(...q));
    else for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i], p[i + 1] ?? p[i]];
      top.quadraticCurveTo(...a, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    top.stroke();
  }
}

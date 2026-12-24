// The hand the book is written in: nobody's alphabet, but written as a chancery
// italic is, with a broad nib held at a slant, narrow bodies, and long strokes above
// and below that end in flags and tails. A letter's body stands between 0 and 1.
const shapes = {
  narrow: [
    'M.1 .14C.2 -.04 .4 .04 .36 .26C.3 .5 .1 .6 .14 .84C.18 1.02 .36 1 .46 .84',
    'M.24 1C.27 .7 .27 .4 .26 .2C.25 -.06 .04 -.06 .06 .14C.1 .3 .34 .2 .48 .04',
    'M.48 -.9C.36 -1.06 .22 -.98 .22 -.7C.22 -.2 .2 .3 .18 .78C.18 1.04 .36 1.02 .48 .84',
    'M.04 .3C.16 .14 .3 .36 .48 .18M.26 .26C.26 .6 .28 .88 .12 1',
    'M.08 .14C.2 0 .3 .04 .3 .3C.3 .9 .3 1.3 .22 1.6C.16 1.84 .02 1.88 -.06 1.76',
    'M.4 .06C.12 .1 .06 .5 .2 .56C.36 .6 .44 .4 .3 .34C.12 .3 .02 .98 .46 .94',
  ],
  middling: [
    'M.42 .35C.1 .3 .04 .98 .4 1C.74 .98 .7 .36 .42 .35C.28 .05 .4 -.5 .58 -.82C.66 -.98 .8 -.98 .86 -.86',
    'M.1 .98C.1 .5 .06 .2 .16 .06M.14 .5C.3 .02 .68 -.1 .7 .24C.72 .6 .5 .9 .3 .96',
    'M0 .3C.16 -.1 .62 0 .84 .02M.46 .04C.46 .5 .44 .84 .16 1.02',
    'M.12 .16C.3 -.06 .6 .02 .56 .26C.53 .44 .4 .46 .32 .46C.6 .46 .72 .7 .62 1C.5 1.4 .2 1.62 0 1.5',
    'M.1 .12C.28 -.08 .48 .1 .46 .42C.44 .9 .14 1.3 .14 1.6C.14 1.88 .46 1.86 .46 1.54C.46 1.2 .36 .8 .82 .1',
    'M.1 .15C0 .7 .1 1 .26 .98C.42 .95 .42 .6 .42 .4C.42 .6 .44 .96 .6 .98C.78 1 .84 .6 .72 .12',
    'M.8 -.82C.62 -1.08 .46 -.9 .46 -.5C.46 0 .46 .5 .38 .85C.32 1.05 .1 1 .12 .8C.14 .55 .62 .6 .82 .84',
    'M.1 .05C.1 .5 .2 .64 .42 .64C.64 .64 .74 .5 .76 .02M.46 -.3C.46 .2 .44 .9 .36 1.5',
    'M.2 1C.22 .3 .2 -.3 .22 -.6C.24 -1 .7 -1 .68 -.66C.66 -.34 .36 -.3 .22 -.2M.06 .44C.22 .34 .38 .54 .6 .38',
    'M.22 0C.24 .6 .2 1.2 .14 1.7M.22 .2C.46 -.08 .76 .06 .7 .4C.66 .62 .48 .64 .42 .48',
    'M.7 .1C.3 0 .3 .48 .5 .5C.2 .5 .06 1.02 .42 1C.6 1 .7 .9 .78 .78',
  ],
  wide: [
    'M.05 .8C.3 .8 .45 .4 .32 .18C.2 .02 .08 .3 .28 .6C.5 .95 .8 .5 .68 .2C.56 .02 .44 .3 .64 .6C.85 .95 1.05 .7 1.2 .36',
    'M.26 1C.28 .3 .26 -.2 .28 -.55C.3 -.96 .04 -.96 .06 -.66C.08 -.4 .5 -.36 .82 -.52M.8 1C.82 .3 .78 -.2 .8 -.55C.82 -1 1.2 -.98 1.14 -.64C1.08 -.38 .92 -.34 .8 -.38',
    'M.04 .1C.3 -.08 .8 .22 1.2 -.02M.36 .08C.36 .5 .36 .9 .16 1.02M.84 .1C.82 .5 .82 1.04 1.12 .9',
    'M.5 .5C.42 .36 .26 .5 .36 .66C.5 .86 .78 .6 .66 .3C.5 -.05 .08 .1 .1 .6C.14 1.1 .8 1.1 1.22 .68',
    'M.3 .1C.02 .2 .04 1 .36 .98M.3 .1C.36 -.7 .92 -.95 .94 -.1C.96 .4 .94 .8 .86 1M.66 .55C.84 .46 1 .62 1.2 .48',
  ],
  // How a word may end.
  last: [
    'M.1 .1C.28 -.05 .42 .1 .38 .4C.32 1 .5 1.58 .26 1.82C.1 1.94 -.04 1.76 .08 1.6C.22 1.42 .56 1.5 .82 1.28',
    'M.5 .3C.2 .2 .04 .6 .14 .85C.24 1.1 .62 1.02 .6 .65C.58 .1 .3 -.3 .3 -.66C.3 -.98 .6 -1.02 .8 -.84',
    'M.1 .1C.04 .6 .1 1 .36 .98C.6 .95 .56 .5 .42 .5C.28 .5 .34 .96 .82 .8',
    'M.1 .3C.2 -.06 .56 0 .52 .3C.48 .6 .12 .66 .18 .95C.26 1.3 .62 1.2 .6 1.54C.58 1.82 .3 1.88 .1 1.72',
  ],
  // And how a new thought begins.
  first: [
    'M1.5 -.66C1.1 -1.04 .2 -.86 .2 -.1C.2 .6 .5 1.06 1 1C1.4 .94 1.6 .6 1.46 .3M.86 -.86C.9 -.3 .9 .5 .7 1.2C.56 1.6 .24 1.7 .08 1.5',
    'M.1 -.3C.1 -.86 .7 -.96 .8 -.5C.9 0 .7 .7 .4 1C.2 1.2 .04 1 .14 .8C.4 .5 1 1 1.7 .8M.8 -.4C1 -.98 1.6 -.98 1.5 -.5C1.4 0 1 .2 .84 .2',
    'M.06 -.5C.4 -1.06 .9 -.66 1.5 -.86M.84 -.78C.8 0 .8 .5 .6 .9C.4 1.2 .1 1 .16 .74C.22 .5 .5 .5 .8 .7C1.1 .9 1.4 1 1.7 .7',
    'M.4 .9C.1 .5 .1 -.5 .6 -.8C1 -.98 1.2 -.5 .9 -.1C.7 .2 .5 .2 .5 .2C.9 .2 1.2 .4 1.1 .8C1 1.2 .5 1.1 .3 .9C.1 1.4 .8 1.7 1.7 1.2',
    'M.1 .1C.1 -.7 1 -1.1 1.1 -.4C1.2 .3 .5 .9 .2 .6C.0 .3 .6 -.1 1 .3C1.3 .6 1.1 1.4 .6 1.6C.4 1.7 .2 1.6 .2 1.4M1.1 -.3C1.3 -.7 1.5 -.8 1.7 -.7',
  ],
};
export type Width = keyof typeof shapes;
export const room: Record<Width, number> = { narrow: 0.52, middling: 0.86, wide: 1.26, last: 0.86, first: 1.8 };

// What a nib leaves when it is drawn along a path without being turned: broad down
// the main strokes, a hair across the joins.
const nib = [Math.cos(-0.72), Math.sin(-0.72)];
function ink(d: string, broad: number) {
  const shape = new Path2D();
  for (const part of d.split('M').filter(Boolean)) {
    // Every stroke is a run of curves: walk along each.
    const [[x0, y0], ...ends] = part.split('C').map((run) => run.trim().split(/[ ,]+/).map(Number));
    const at = [{ x: x0, y: y0 }];
    for (const [a, b, c, e, x, y] of ends) {
      const { x: p, y: q } = at[at.length - 1];
      const steps = Math.max(5, Math.round((Math.hypot(a - p, b - q) + Math.hypot(c - a, e - b) + Math.hypot(x - c, y - e)) / 0.085));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const [f, g, h, k] = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
        at.push({ x: f * p + g * a + h * c + k * x, y: f * q + g * b + h * e + k * y });
      }
    }
    const n = at.length - 1;
    // It lands and leaves lightly.
    const wide = (i: number) => ((broad / 2) * Math.min(1, 0.45 + (Math.min(i, n - i) / n) * 5)) as number;
    for (let i = 0; i < n; i++) {
      const [a, b, v, w] = [at[i], at[i + 1], wide(i), wide(i + 1)];
      const four = [[a.x - nib[0] * v, a.y - nib[1] * v], [a.x + nib[0] * v, a.y + nib[1] * v], [b.x + nib[0] * w, b.y + nib[1] * w], [b.x - nib[0] * w, b.y - nib[1] * w]];
      if ((b.x - a.x) * nib[1] - (b.y - a.y) * nib[0] < 0) four.reverse();
      four.forEach(([x, y], k) => (k ? shape.lineTo(x, y) : shape.moveTo(x, y)));
      shape.closePath();
    }
  }
  return shape;
}
const script = Object.fromEntries(Object.entries(shapes).map(([k, all]) => [k, all.map((d) => ({ body: ink(d, 0.17), hair: new Path2D(d) }))])) as Record<Width, { body: Path2D; hair: Path2D }[]>;

export function letter(pen: CanvasRenderingContext2D, x: number, y: number, size: number, width: Width, which: number) {
  const all = script[width];
  const { body, hair } = all[Math.min(all.length - 1, Math.floor(which * all.length))];
  pen.save();
  pen.transform(size, 0, size * -0.13, size, x + 0.07 * size, y);
  pen.fill(body);
  pen.lineWidth = Math.max(0.045, 0.32 / size);
  pen.stroke(hair);
  pen.restore();
}

// The knot a writing master ends a page with: one line that loops along and back
// without lifting, widest in the middle, its loops crossing.
export function flourish(pen: CanvasRenderingContext2D, x: number, y: number, long: number, loops: number, colour: string, second: string) {
  const high = long / (loops * 2.1);
  const strand = (way: number, tall: number, slip: number) => {
    const n = loops * 26;
    const at = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const swell = Math.sin(Math.PI * t) ** 0.75;
      const turn = Math.PI * 2 * loops * t + slip;
      return [
        x + (t - 0.5) * long + Math.sin(turn) * high * 0.8 * swell,
        y + way * Math.cos(turn) * high * 0.72 * tall * swell + way * (t - 0.5) * high * 0.25,
      ];
    });
    pen.beginPath();
    const broad = Math.max(1.1, high * 0.075);
    for (let i = 0; i < n; i++) {
      const [[ax, ay], [bx, by]] = [at[i], at[i + 1]];
      const [u, v] = [i, i + 1].map((k) => (broad / 2) * Math.min(1, 0.3 + (Math.min(k, n - k) / n) * 6));
      const four = [[ax - nib[0] * u, ay - nib[1] * u], [ax + nib[0] * u, ay + nib[1] * u], [bx + nib[0] * v, by + nib[1] * v], [bx - nib[0] * v, by - nib[1] * v]];
      if ((bx - ax) * nib[1] - (by - ay) * nib[0] < 0) four.reverse();
      four.forEach(([px, py], k) => (k ? pen.lineTo(px, py) : pen.moveTo(px, py)));
      pen.closePath();
    }
    pen.fill();
    pen.beginPath();
    at.forEach(([px, py]) => pen.lineTo(px, py));
    pen.lineWidth = 0.4;
    pen.stroke();
  };
  pen.fillStyle = pen.strokeStyle = second;
  strand(-1, 0.72, 0);
  pen.fillStyle = pen.strokeStyle = colour;
  strand(1, 1, 0);
}

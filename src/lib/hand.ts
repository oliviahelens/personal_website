// The hand the book is written in. The pages change but the script does not. A
// letter stands in a space of its own, x-height 0 to 1, with room above and below
// for its tall strokes and tails.
const shapes = {
  narrow: [
    'M.1 .12C.22 -.06 .42 .08 .36 .3C.3 .52 .1 .6 .14 .85C.2 1.04 .4 1 .46 .84',
    'M.24 1C.26 .7 .26 .4 .26 .2C.26 -.1 .02 -.08 .06 .14C.1 .3 .34 .2 .46 .08',
    'M.28 1C.3 .4 .3 0 .3 -.35C.3 -.68 .06 -.68 .06 -.45',
    'M.06 .28C.18 .16 .3 .4 .46 .26M.26 .3C.26 .6 .28 .9 .14 1',
    'M.4 .06C.12 .1 .06 .5 .2 .56C.36 .6 .44 .4 .3 .34C.12 .3 .02 .98 .46 .96',
    'M.1 .1C.2 0 .28 .05 .28 .25C.28 .8 .26 1.2 .2 1.5',
  ],
  middling: [
    'M.42 .35C.1 .3 .04 .98 .4 1C.76 .98 .7 .36 .42 .35C.3 .1 .5 -.3 .78 -.5',
    'M.08 .92C.02 .3 .1 0 .24 .02C.4 .05 .38 .5 .39 .5C.4 .5 .38 0 .56 .02C.74 .05 .78 .5 .66 1',
    'M.04 .3C.2 -.1 .66 -.1 .8 .3M.42 .02C.42 .5 .4 .8 .18 1',
    'M.14 .16C.3 -.06 .62 .02 .58 .28C.55 .46 .4 .47 .34 .46C.6 .46 .72 .66 .64 .85C.5 1.12 .14 1.02 .1 .8',
    'M.12 .12C.3 -.08 .5 .1 .48 .4C.46 .8 .2 1.1 .16 1.32C.16 1.56 .5 1.52 .48 1.28C.46 1.05 .3 .8 .74 .25',
    'M.1 .15C0 .7 .1 1 .26 .98C.42 .95 .42 .6 .42 .4C.42 .6 .44 .96 .6 .98C.78 1 .84 .6 .72 .12',
    'M.46 -.65C.4 -.1 .42 .6 .36 .85C.3 1.05 .08 1 .1 .8C.12 .55 .6 .55 .78 .78',
    'M.1 .05C.1 .5 .2 .62 .42 .62C.64 .62 .72 .5 .74 .05M.42 -.02L.4 1',
    'M.2 1L.22 -.3C.22 -.75 .66 -.8 .66 -.45C.66 -.12 .3 -.15 .24 -.02M.06 .5C.2 .42 .34 .56 .5 .46',
    'M.2 0L.18 1.5M.2 .14C.5 -.1 .78 .1 .7 .42C.66 .62 .48 .62 .44 .48',
    'M.7 .1C.3 0 .3 .48 .5 .5C.2 .5 .06 1.02 .42 1C.6 1 .7 .9 .76 .8',
  ],
  wide: [
    'M.05 .8C.3 .8 .45 .4 .32 .18C.2 .02 .08 .3 .28 .6C.5 .95 .8 .5 .68 .2C.56 .02 .44 .3 .64 .6C.85 .95 1.05 .7 1.18 .4',
    'M.27 1C.28 .4 .28 0 .28 -.3C.28 -.75 .05 -.7 .06 -.42C.08 -.2 .5 -.2 .82 -.3M.8 1C.8 .4 .8 0 .8 -.3C.8 -.75 1.15 -.75 1.12 -.42C1.08 -.2 .9 -.18 .8 -.2',
    'M.04 .1C.3 -.08 .8 .22 1.18 0M.36 .08C.36 .5 .36 .9 .18 1M.84 .1C.82 .5 .82 1.02 1.1 .9',
    'M.5 .5C.42 .36 .26 .5 .36 .66C.5 .86 .78 .6 .66 .3C.5 -.05 .08 .1 .1 .6C.14 1.1 .8 1.1 1.2 .7',
    'M.3 .1C.02 .2 .04 1 .36 .98M.3 .1C.4 -.5 .9 -.6 .94 .1C.96 .5 .94 .8 .86 1M.66 .55C.84 .46 1 .62 1.18 .5',
  ],
  // How a word may end: with a flourish.
  last: [
    'M.12 .1C.3 -.05 .44 .1 .4 .4C.36 .9 .5 1.3 .3 1.5C.1 1.58 .02 1.3 .2 1.2C.4 1.1 .6 1.2 .76 1.05',
    'M.5 .3C.2 .2 .04 .6 .14 .85C.24 1.1 .62 1.02 .6 .65C.58 .2 .4 -.1 .12 -.5',
    'M.1 .1C.04 .6 .1 1 .36 .98C.6 .95 .56 .5 .44 .5C.3 .5 .36 .9 .76 .72',
    'M.1 .3C.2 -.06 .56 0 .54 .3C.52 .6 .14 .66 .2 .95C.26 1.2 .6 1.15 .6 1.36C.58 1.55 .4 1.52 .34 1.42',
  ],
};
// Letters fit to be painted large: round ones, with nothing above or below.
const great = [shapes.middling[1], shapes.middling[2], shapes.middling[5], shapes.middling[7], shapes.middling[10], shapes.narrow[0], shapes.last[2]].map((d) => {
  const at = [...d.matchAll(/-?\d*\.?\d+/g)].map(Number).filter((_, i) => i % 2 === 0);
  return { glyph: new Path2D(d), middle: (Math.min(...at) + Math.max(...at)) / 2, across: Math.max(...at) - Math.min(...at) };
});
export type Width = keyof typeof shapes;
export const room: Record<Width, number> = { narrow: 0.5, middling: 0.85, wide: 1.25, last: 0.82 };
const script = Object.fromEntries(Object.entries(shapes).map(([k, all]) => [k, all.map((d) => new Path2D(d))])) as Record<Width, Path2D[]>;

// A broad nib held at a slant: a few thin strokes side by side, so that a letter
// is thick one way and thin the other. `broad` is how wide the nib is.
export function letter(pen: CanvasRenderingContext2D, x: number, y: number, size: number, width: Width, which: number, broad = 0.13) {
  const all = script[width];
  write(pen, all[Math.min(all.length - 1, Math.floor(which * all.length))], x, y, size, broad);
}
// One in a painted initial, about the point given.
export function capital(pen: CanvasRenderingContext2D, x: number, y: number, size: number, which: number, broad: number) {
  const { glyph, middle, across } = great[Math.floor(which * great.length)];
  const fit = size * Math.min(1, 1.05 / across);
  write(pen, glyph, x - (middle - 0.05) * fit, y - fit / 2, fit, broad);
}
function write(pen: CanvasRenderingContext2D, glyph: Path2D, x: number, y: number, size: number, broad: number) {
  const strokes = Math.max(3, Math.round(broad / 0.045));
  pen.lineWidth = broad * 0.36 + 0.012;
  for (let i = 0; i < strokes; i++) {
    const k = i / (strokes - 1) - 0.5;
    pen.save();
    pen.transform(size, 0, size * -0.1, size, x + (k * broad * 0.8 + 0.04) * size, y - k * broad * 0.62 * size);
    pen.stroke(glyph);
    pen.restore();
  }
}

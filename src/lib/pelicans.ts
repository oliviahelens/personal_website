// The three pelicans over Half Moon Bay. Every so often they leave the painting in a
// line, go round over the pictures near it, and come back to their places in the sky.
import { ease, mix, trail, type Point } from './lizard';
import { load, overlay, shape } from './overlay';

const SCAN = [1400, 1119] as const;
// Each bird is cut in three, at three times its painted size: where a piece is in the
// sheet, where it was in the painting, and how big it is.
type Piece = readonly [sheet: number, x: number, y: number, w: number, h: number];
const birds: { far: Piece; near: Piece; body: Piece; middle: Point; shoulders: [far: Point, near: Point] }[] = [
  { far: [0, 208, 252, 78, 69], near: [80, 194, 266, 81, 102], body: [163, 186, 259, 147, 63], middle: [212, 270], shoulders: [[217, 268], [213, 271]] },
  { far: [312, 333, 225, 78, 78], near: [392, 319, 243, 78, 96], body: [472, 310, 235, 159, 69], middle: [337, 246], shoulders: [[343, 245], [334, 250]] },
  { far: [633, 397, 271, 66, 60], near: [701, 387, 282, 51, 69], body: [754, 381, 277, 108, 48], middle: [400, 285], shoulders: [[402, 284], [396, 287]] },
];
const homes = birds.map(({ middle }): Point => [middle[0] / SCAN[0], middle[1] / SCAN[0]]);

// The way the first one goes, all in widths of the painting, from its top left corner.
const before: Point[] = [[0.62, 0.206], [0.45, 0.201], [0.286, 0.197]];
const round: Point[] = [
  [0, 0.178], [-0.25, 0.13], [-0.6, 0.06], [-1, -0.02], [-1.38, -0.14], [-1.6, -0.36], [-1.45, -0.6], [-1.1, -0.71], [-0.6, -0.7], [0, -0.64],
  [0.6, -0.67], [1.08, -0.61], [1.38, -0.42], [1.34, -0.13], [1.05, 0.06], [0.76, 0.16],
];
const after: Point[] = [[0, 0.19], [-0.15, 0.185]];
const TOP = 0.95; // how far above the painting they may be seen
const PACE = 0.42; // widths a second

export function pelicans(painting: HTMLImageElement) {
  let flight: HTMLCanvasElement | null = null;
  let sky: SVGElement | null = null;
  let seen = false;
  let waiting = 0;
  const wait = (least: number, most: number) => {
    clearTimeout(waiting);
    waiting = window.setTimeout(() => fly().catch(() => {}), (least + Math.random() * (most - least)) * 1000);
  };
  const home = () => {
    flight?.remove();
    sky?.remove();
    flight = sky = null;
  };

  async function fly() {
    if (flight || !seen || document.hidden || !painting.complete) return;
    const [sheet] = await Promise.all([load('/pelicans.webp'), load('/pelican-sky.webp')]);
    if (flight || !seen) return;
    const frame = painting.getBoundingClientRect();
    const wide = frame.width;
    const k = Math.min(2, devicePixelRatio || 1);
    const w = document.documentElement.clientWidth;
    const h = wide * (TOP + 0.55);
    const canvas = (flight = document.createElement('canvas'));
    canvas.setAttribute('aria-hidden', 'true');
    [canvas.width, canvas.height] = [Math.round(w * k), Math.round(h * k)];
    Object.assign(canvas.style, {
      position: 'absolute', zIndex: '3', pointerEvents: 'none', width: `${w}px`, height: `${h}px`,
      left: `${scrollX}px`, top: `${frame.top + scrollY - TOP * wide}px`,
    });
    const pen = canvas.getContext('2d')!;
    pen.imageSmoothingQuality = 'high';

    // Where there is no room beside the painting they are not gone so long.
    const reach = Math.max(0.35, Math.min(1, frame.left / (wide * 1.5)));
    const way = [...before, homes[0], ...round.map(([x, y]): Point => [x < 0 ? x * reach : x, y]), ...before.slice(1), homes[0], ...after];
    const { at, mark } = trail(way);
    const [start, stop] = [mark(before.length), mark(way.length - 1 - after.length)];
    // The others follow it, and each has its own height to come back to.
    const behind = homes.map(([x]) => x - homes[0][0]);
    const own = homes.map(([x, y], i) => [start, stop].map((s) => {
      const p = at(s - behind[i]);
      return [x - p.x, y - p.y];
    }));

    const draw = (i: number, x: number, y: number, size: number, facing: number, tilt: number, beat: number) => {
      const { far, near, body, middle, shoulders } = birds[i];
      const put = ([from, px, py, pw, ph]: Piece) => pen.drawImage(sheet, from, 0, pw, ph, px, py, pw / 3, ph / 3);
      const wing = (piece: Piece, [sx, sy]: Point, stretch: number) => {
        pen.save();
        pen.translate(sx, sy);
        pen.rotate(0.1);
        pen.scale(1, stretch);
        pen.rotate(-0.1);
        pen.translate(-sx, -sy);
        put(piece);
        pen.restore();
      };
      pen.save();
      pen.translate(x, y);
      pen.scale(size * facing, size);
      pen.rotate(tilt);
      pen.translate(-middle[0], beat * 1.3 - middle[1]);
      // Painted wings beat by being seen more or less from the side.
      const open = 1 - 0.4 * Math.abs(beat);
      wing(far, shoulders[0], open + 0.65 * beat);
      put(body);
      wing(near, shoulders[1], open - 0.65 * beat);
      pen.restore();
    };

    let s = start;
    let t = 0;
    let last = performance.now();
    const step = (now: number) => {
      if (flight !== canvas) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      t += dt;
      const left = stop - s;
      s = Math.min(stop, s + PACE * dt * Math.min(0.02 + ease((t - 0.5) / 1.8), 0.16 + 0.84 * ease(left / 1.2)));
      if (s >= stop) {
        home();
        if (seen) wait(60, 130);
        return;
      }
      pen.setTransform(k, 0, 0, k, 0, 0);
      pen.clearRect(0, 0, w, h);
      const out = ease((s - start) / 1.3) * ease(left / 1.7);
      for (let i = birds.length - 1; i >= 0; i--) {
        const p = at(s - behind[i] * mix(1, 2.4, out));
        const [from, to] = own[i];
        const [a, b] = [1 - ease((s - start) / 0.9), 1 - ease(left / 0.9)];
        const x = p.x + from[0] * a + to[0] * b;
        const y = p.y + from[1] * a + to[1] * b + Math.sin(t * 0.8 + i * 1.9) * 0.012 * out;
        // A few beats and a glide, and each takes the beat from the one in front.
        const own_t = t - i * 0.4;
        const turn = own_t % 4.4;
        const working = own_t < 2.8 ? ease(own_t / 0.5) * ease((2.8 - own_t) / 0.5) : ease(turn / 0.4) * ease((2.3 - turn) / 0.5);
        const beat = working * ease(left / 0.8) * Math.sin(own_t * 2 * Math.PI * 2.3);
        // Smaller on the far side, and thin for a moment as it turns.
        const size = (wide / SCAN[0]) * mix(1, 2.8, out) * mix(1, 0.75, ease((-y - 0.05) / 0.5));
        const facing = Math.max(-1, Math.min(1, -p.dx * 1.7));
        const tilt = -Math.max(-0.4, Math.min(0.4, Math.atan2(p.dy, Math.abs(p.dx)))) * out;
        draw(i, frame.left + x * wide, (y + TOP) * wide, size, Math.abs(facing) < 0.2 ? Math.sign(facing || 1) * 0.2 : facing, tilt, beat);
      }
      requestAnimationFrame(step);
    };
    sky = overlay(painting, SCAN, shape('image', { href: '/pelican-sky.webp', x: 182, y: 221, width: 239, height: 87 }));
    document.body.append(canvas);
    step(last);
  }

  new IntersectionObserver(([entry]) => {
    seen = entry.intersectionRatio > 0.6;
    if (seen && !flight) wait(6, 13);
    else if (!entry.isIntersecting) {
      clearTimeout(waiting);
      home();
    }
  }, { threshold: [0, 0.61] }).observe(painting);
  addEventListener('resize', home);
}

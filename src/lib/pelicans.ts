// The three pelicans over Half Moon Bay. Every so often they leave the painting in a
// line, go round over the pictures near it, and come back to their places in the sky.
import { ease, mix, trail, type Point } from './lizard';
import { load, overlay, shape } from './overlay';

const SCAN = [1400, 1119] as const;
// Each bird is cut in three, at three times its painted size: where a piece is in the
// sheet, where it was in the painting, and how big it is.
type Piece = readonly [sheet: number, x: number, y: number, w: number, h: number];
type Span = readonly [shoulder: Point, tip: Point];
const birds: { far: Piece; near: Piece; body: Piece; middle: Point; spans: [far: Span, near: Span] }[] = [
  { far: [0, 208, 252, 78, 69], near: [80, 194, 266, 81, 102], body: [163, 186, 259, 147, 63], middle: [212, 270], spans: [[[217, 268], [222, 255]], [[213, 271], [204.5, 296.5]]] },
  { far: [312, 333, 225, 78, 78], near: [392, 319, 243, 78, 96], body: [472, 310, 235, 159, 69], middle: [337, 246], spans: [[[343, 245], [352, 227.5]], [[334, 250], [327, 271.5]]] },
  { far: [633, 397, 271, 66, 60], near: [701, 387, 282, 51, 69], body: [754, 381, 277, 108, 48], middle: [400, 285], spans: [[[402, 284], [410, 273.5]], [[396, 287], [394, 302]]] },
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

// They were painted seen from a little above, on a glide with their wings bowed. From
// that it can be told how the same wings would look held at any other angle.
const ABOVE = 0.715;
const BOWED = -0.21;
const BEATS = 2.15; // a second
const DOWN = 0.56; // of each beat is the push; the lift is quicker

// Where a wing is in its beat, from 1 at the top to -1, and how fast it goes down.
const stroke = (beats: number) => {
  const p = beats - Math.floor(beats);
  const a = p < DOWN ? (Math.PI * p) / DOWN : Math.PI * (1 + (p - DOWN) / (1 - DOWN));
  return { high: Math.cos(a), push: Math.sin(a) };
};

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

    const draw = (i: number, x: number, y: number, size: number, facing: number, tilt: number, bank: number, beats: number, effort: number) => {
      const { far, near, body, middle, spans } = birds[i];
      const arm = stroke(beats);
      const hand = stroke(beats - 0.1); // the tips come after
      const lift = Math.max(0, -arm.push) * effort;
      const press = arm.push * effort;
      const inner = mix(BOWED, 0.1 + 0.62 * arm.high, effort);
      const outer = mix(BOWED, 0.1 + 0.72 * hand.high, effort) - 0.5 * lift;
      const wing = ([from, px, py, pw, ph]: Piece, [shoulder, tip]: Span, side: number) => {
        // Row by row from the shoulder out, each going on from where the last one ended.
        const seen = (held: number) => Math.sin(ABOVE + bank + side * held) / Math.sin(ABOVE + side * BOWED);
        const up = tip[1] < shoulder[1];
        const root = Math.round((shoulder[1] - py) * 3);
        const rows = up ? root : ph - root;
        const high = 4;
        pen.drawImage(sheet, from, up ? root : 0, pw, up ? ph - root : root, px, up ? shoulder[1] : py, pw / 3, (up ? ph - root : root) / 3);
        let [dx, dy] = [0, 0];
        for (let row = 0; row < rows; row += high) {
          const tall = Math.min(high, rows - row);
          const out = row / rows;
          const wrist = ease((out - 0.3) / 0.35);
          const held = mix(inner, outer, wrist);
          // Half folded on the way up, with the hand swept back.
          const spread = 1 - 0.32 * lift * wrist;
          const stretch = seen(held) * spread;
          const slope = (tip[0] - shoulder[0]) / Math.abs(tip[1] - shoulder[1]);
          const painted = tall / 3;
          const thick = Math.max(0.16, Math.abs(stretch)) * (stretch < 0 ? -1 : 1);
          pen.save();
          pen.translate(mix(shoulder[0], tip[0], out) + dx, shoulder[1] + (up ? -dy : dy));
          pen.transform(1, -0.2 * press * wrist, 0, thick, 0, 0); // the front edge leads
          pen.translate(-mix(shoulder[0], tip[0], out), 0);
          const top = up ? root - row - tall : root + row;
          const over = row + tall < rows ? 1 : 0;
          if (up) pen.drawImage(sheet, from, top - over, pw, tall + over, px, -(tall + over) / 3, pw / 3, (tall + over) / 3);
          else pen.drawImage(sheet, from, top, pw, tall + over, px, 0, pw / 3, (tall + over) / 3);
          pen.restore();
          dx += painted * slope * ((Math.cos(held) / Math.cos(BOWED)) * spread - 1) + painted * 0.35 * lift * wrist;
          dy += painted * stretch;
        }
      };
      pen.save();
      pen.translate(x, y);
      pen.scale(size * facing, size);
      pen.rotate(tilt + 0.05 * effort * arm.high);
      // The push carries the body up, and it sinks again while the wings are lifted.
      pen.translate(-middle[0], effort * 1.7 * Math.sin((beats - 0.03) * 2 * Math.PI) - middle[1]);
      wing(far, spans[0], 1);
      pen.drawImage(sheet, body[0], 0, body[3], body[4], body[1], body[2], body[3] / 3, body[4] / 3);
      wing(near, spans[1], -1);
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
        const y = p.y + from[1] * a + to[1] * b - Math.cos(((t - i * 0.4 - 2.3) / 4.4) * 2 * Math.PI) * 0.014 * out;
        // A few beats up and a long glide down, each taking the beat from the one in front.
        const own_t = t - i * 0.4;
        const turn = own_t % 4.4;
        const working = own_t < 2.8 ? ease(own_t / 0.5) * ease((2.8 - own_t) / 0.5) : ease(turn / 0.4) * ease((2.3 - turn) / 0.5);
        const effort = working * ease(left / 0.8);
        // Smaller on the far side, and thin for a moment as it turns.
        const size = (wide / SCAN[0]) * mix(1, 2.8, out) * mix(1, 0.75, ease((-y - 0.05) / 0.5));
        const facing = Math.max(-1, Math.min(1, -p.dx * 1.7));
        const tilt = -Math.max(-0.4, Math.min(0.4, Math.atan2(p.dy, Math.abs(p.dx)))) * out;
        // They lean into the turns.
        const bank = 0.4 * p.dy * out;
        draw(i, frame.left + x * wide, (y + TOP) * wide, size, Math.abs(facing) < 0.2 ? Math.sign(facing || 1) * 0.2 : facing, tilt, bank, Math.max(0, own_t) * BEATS + DOWN / 2, effort);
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

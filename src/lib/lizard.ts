// One of the lizards in Escher's Reptiles, out for a walk. It gets up off the
// drawing, climbs out of the frame, crosses the picture next door, stops there for a
// snort as the one on the dodecahedron does, and goes home to lie flat in its place.
import { load } from './overlay';

export type Point = [x: number, y: number];

// The place is the pale lizard whole in the middle of the paper, measured on a scan
// this big: its outline, and the pencil lines of the pattern that cross it.
const SCAN: Point = [1400, 1273];
const outline: Point[] = [
  [477, 724], [512, 702], [558, 713], [570, 704], [577, 676], [576, 667], [549, 646], [552, 637], [560, 634], [571, 631], [580, 631], [585, 640],
  [582, 648], [602, 666], [601, 699], [625, 727], [622, 700], [628, 680], [642, 672], [672, 680], [689, 673], [706, 685], [682, 708], [650, 690],
  [651, 698], [644, 716], [656, 727], [664, 752], [678, 762], [709, 762], [725, 750], [735, 744], [720, 777], [688, 787], [653, 781], [646, 795],
  [628, 815], [654, 854], [640, 865], [632, 870], [617, 843], [599, 827], [605, 801], [622, 779], [582, 770], [569, 808], [540, 798], [517, 800],
  [508, 783], [516, 778], [534, 776], [541, 782], [557, 783], [559, 760], [553, 750], [511, 758], [482, 736],
];
const pencil: [Point, Point][] = [
  [[512, 702], [510, 757]], [[577, 675], [602, 666]], [[628, 680], [682, 708]], [[680, 762], [680, 786]], [[508, 783], [569, 808]], [[599, 827], [628, 815]],
];
// The middle of its back, from the nose to the tip of the tail, and half its width there.
const back: [u: number, x: number, y: number, half: number][] = [
  [0, 477, 725, 2], [0.03, 496, 727, 16], [0.06, 515, 729, 27], [0.09, 534, 731, 23], [0.13, 558, 734, 18], [0.18, 571, 736, 24], [0.22, 580, 737, 32],
  [0.3, 593, 740, 34], [0.36, 606, 744, 31], [0.48, 643, 757, 26], [0.53, 652, 761, 19], [0.66, 677, 770, 13], [0.85, 714, 766, 9], [1, 735, 745, 1],
];
const bent: { knee: Point; foot: Point }[] = [
  { knee: [589, 674], foot: [566, 647] }, { knee: [566, 794], foot: [532, 789] }, { knee: [638, 690], foot: [682, 690] }, { knee: [613, 814], foot: [634, 848] },
];

// The way round, in widths and heights of the print. It lies facing left, and must be
// facing left again when it gets back, so one way or the other it has to turn round.
const HOME: Point = [477 / SCAN[0], 725 / SCAN[1]];
const behind: Point[] = [[0.66, 0.56], [0.6, 0.575], [0.525, 0.6], [0.46, 0.597], [0.4, 0.58]];
const ahead: Point[] = [[0.25, 0.555], [0.16, 0.54]];
const toLeft: Point[] = [
  [0.25, 0.555], [0.12, 0.56], [-0.03, 0.59], [-0.2, 0.59], [-0.37, 0.53], [-0.5, 0.42], [-0.53, 0.3], [-0.44, 0.19], [-0.28, 0.15], [-0.1, 0.18],
  [0.07, 0.25], [0.22, 0.32], [0.37, 0.37], [0.52, 0.4], [0.65, 0.44], [0.72, 0.51], [0.69, 0.58],
];
const toRight: Point[] = [
  [0.26, 0.56], [0.18, 0.52], [0.16, 0.44], [0.23, 0.37], [0.36, 0.34], [0.52, 0.35], [0.7, 0.38], [0.87, 0.38], [1.04, 0.34], [1.21, 0.3],
  [1.37, 0.31], [1.49, 0.39], [1.51, 0.51], [1.42, 0.61], [1.26, 0.66], [1.07, 0.67], [0.9, 0.65], [0.76, 0.62],
];

// A smooth line through the points, measured, so that it can be walked at a pace.
export function trail(points: Point[]) {
  const line: Point[] = [];
  for (let i = 0; i + 3 < points.length; i++)
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      const [a, b, c, d] = points.slice(i, i + 4);
      line.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)) as Point);
    }
  const far = [0];
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  // Where it is after going so far, and which way it faces there.
  const at = (s: number) => {
    const last = line.length - 1;
    let i = far.findIndex((f) => f >= s);
    i = i < 0 ? last : Math.max(1, i);
    const [p, q] = [line[i - 1], line[i]];
    const long = far[i] - far[i - 1];
    const [dx, dy] = [(q[0] - p[0]) / long, (q[1] - p[1]) / long];
    const t = s - far[i - 1];
    return { x: p[0] + dx * t, y: p[1] + dy * t, dx, dy };
  };
  return { at, mark: (point: number) => far[(point - 1) * 24] };
}

// Half its width, from the nose to the tip of the tail.
const girth: Point[] = [
  [0, 0.018], [0.012, 0.031], [0.028, 0.038], [0.055, 0.034], [0.1, 0.044], [0.135, 0.063], [0.165, 0.066], [0.205, 0.071], [0.245, 0.062], [0.28, 0.062],
  [0.34, 0.083], [0.43, 0.095], [0.5, 0.09], [0.57, 0.074], [0.64, 0.056], [0.74, 0.04], [0.86, 0.025], [0.96, 0.012], [1, 0.003],
];
const thick = (u: number) => {
  const i = Math.max(1, girth.findIndex(([v]) => v >= u));
  const [[a, p], [b, q]] = [girth[i - 1], girth[i]];
  const t = (u - a) / (b - a);
  return p + (q - p) * t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};
// The same, for when it is lying down.
const lain = (u: number) => {
  const i = Math.max(1, back.findIndex(([v]) => v >= u));
  const [a, b] = [back[i - 1], back[i]];
  const t = (u - a[0]) / (b[0] - a[0]);
  return { x: mix(a[1], b[1], t), y: mix(a[2], b[2], t), half: mix(a[3], b[3], t), dx: a[1] - b[1], dy: a[2] - b[2] };
};
const legs = [[0.32, 1, 0], [0.32, -1, 0.5], [0.55, 1, 0.5], [0.55, -1, 0]] as const; // where, which side, and when in the stride

const [ink, paper] = ['104 88 68', '233 211 179'];

// The sheet it is made from: its back unrolled, an upper and a lower limb, and a foot,
// at so many dots to its length. There is a row for each way the light may come from,
// ahead of it and then round by quarters, so that the light stays put when it turns.
const DOTS = 352;
const ROW = 64;
type Part = readonly [x: number, w: number, h: number, start: number, reach: number];
const upper: Part = [356, 70, 42, 0.05, 0.09];
const lower: Part = [430, 66, 36, 0.05, 0.085];
const paw: Part = [500, 56, 56, 0.036, 0];
const LIGHT: Point = [-0.6, -0.8];
type Pen = CanvasRenderingContext2D;
// Lays a piece of the sheet down with its corner and its two sides where they are given.
function lay(pen: Pen, sheet: CanvasImageSource, [x, y, w, h]: number[], corner: Point, along: Point, across: Point) {
  const towards = (v: Point) => (v[0] * LIGHT[0] + v[1] * LIGHT[1]) / (Math.hypot(...v) || 1);
  const from = (Math.atan2(towards(across), -towards(along)) / (Math.PI / 2) + 4) % 4;
  const solid = pen.globalAlpha;
  pen.save();
  pen.transform(along[0] / w, along[1] / w, across[0] / h, across[1] / h, ...corner);
  pen.drawImage(sheet, x, y + Math.floor(from) * ROW, w, h, 0, 0, w, h);
  pen.globalAlpha = solid * (from % 1);
  pen.drawImage(sheet, x, y + (Math.ceil(from) % 4) * ROW, w, h, 0, 0, w, h);
  pen.restore();
}

// How flat it is may differ along its length: 0 is up and about, 1 is a drawing.
function draw(pen: Pen, sheet: CanvasImageSource, at: ReturnType<typeof trail>['at'], s: number, long: number, flat: (u: number) => number, on: (p: Point) => Point) {
  const stride = long * 0.26;
  const beat = s / stride;
  // The body follows the trail, swinging from side to side.
  const spine = (u: number) => {
    const p = at(s - u * long);
    const sway = Math.sin(2 * Math.PI * (beat - u * 1.05)) * long * (0.012 + 0.04 * u * u);
    const f = flat(u);
    if (!f) return { x: p.x - p.dy * sway, y: p.y + p.dx * sway, dx: p.dx, dy: p.dy };
    const q = lain(u);
    const [x, y] = on([q.x, q.y]);
    const size = Math.hypot(q.dx, q.dy);
    const [dx, dy] = [mix(p.dx, q.dx / size, f), mix(p.dy, q.dy / size, f)];
    const whole = Math.hypot(dx, dy) || 1;
    return { x: mix(p.x - p.dy * sway, x, f), y: mix(p.y + p.dx * sway, y, f), dx: dx / whole, dy: dy / whole };
  };
  const scan = on([SCAN[0], 0])[0] - on([0, 0])[0];
  const half = (u: number) => mix(thick(u) * long, (lain(u).half / SCAN[0]) * scan, flat(u));
  const edge = (u: number, side: number, k = 1): Point => {
    const p = spine(u);
    return [p.x - p.dy * side * half(u) * k, p.y + p.dx * side * half(u) * k];
  };

  for (const [n, [u, side, when]] of legs.entries()) {
    const f = flat(u);
    // A foot stays where it is put until the body has gone by, then swings on.
    const phase = (((beat + when) % 1) + 1) % 1;
    const put = (from: number): Point => {
      const p = at(from - u * long + stride * 0.42);
      return [p.x - p.dy * side * long * 0.185, p.y + p.dx * side * long * 0.185];
    };
    const [was, next] = [put(s - phase * stride), put(s + (1 - phase) * stride)];
    const go = ease((phase - 0.62) / 0.38);
    const lies = { knee: on(bent[n].knee), foot: on(bent[n].foot) };
    const foot: Point = [mix(mix(was[0], next[0], go), lies.foot[0], f), mix(mix(was[1], next[1], go), lies.foot[1], f)];
    const hip = edge(u, side, 0.55);
    const p = spine(u);
    // Both halves of a limb keep their length, so it folds where it must: elbows point
    // back, knees forward.
    const bend = u < 0.4 ? -1 : 1;
    const [ax, ay] = [foot[0] - hip[0], foot[1] - hip[1]];
    const apart = Math.hypot(ax, ay) || 1;
    const out = Math.sqrt(Math.max(0, (long * 0.095) ** 2 - (apart / 2) ** 2));
    const turn = Math.sign(-ay * p.dx + ax * p.dy) * bend * (out / apart);
    const knee: Point = [mix(hip[0] + ax / 2 - ay * turn, lies.knee[0], f), mix(hip[1] + ay / 2 + ax * turn, lies.knee[1], f)];
    const piece = ([x, w, h, start, reach]: Part, a: Point, b: Point, by: number, wide: number) => {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const size = Math.hypot(dx, dy) || 1;
      const [ex, ey] = [dx / size, dy / size];
      const [l, t] = [by * start * long, (wide * long * h) / DOTS];
      const w2 = (by * w * long) / DOTS;
      lay(pen, sheet, [x, 0, w, h], [a[0] - ex * l + (ey * t) / 2, a[1] - ey * l - (ex * t) / 2], [ex * w2, ey * w2], [-ey * t, ex * t]);
    };
    const between = (a: Point, b: Point, reach: number) => Math.hypot(b[0] - a[0], b[1] - a[1]) / (reach * long);
    const thin = mix(1, (scan * 0.0085) / (long * 0.036), f);
    const lead = Math.atan2(p.dy, p.dx) + side * 0.5;
    pen.globalAlpha = 1 - ease(f * 1.6);
    piece(paw, foot, [foot[0] + Math.cos(lead), foot[1] + Math.sin(lead)], 1, 1);
    pen.globalAlpha = 1;
    piece(lower, knee, foot, between(knee, foot, lower[4]), thin);
    piece(upper, hip, knee, between(hip, knee, upper[4]), thin);
    if (!f) continue;
    // Going down, it turns back into a drawing.
    pen.globalAlpha = f;
    for (const [colour, more] of [[ink, 0.005], [paper, 0]] as const) {
      pen.strokeStyle = `rgb(${colour})`;
      pen.lineWidth = scan * 0.017 + long * more;
      pen.beginPath();
      pen.moveTo(...hip);
      pen.lineTo(...knee);
      pen.lineTo(...foot);
      pen.stroke();
    }
    pen.globalAlpha = 1;
  }

  // Slice by slice from the nose, each square to the way the body goes there.
  const steps = 76;
  const line = Array.from({ length: steps + 1 }, (_, i) => spine(i / steps));
  const sides = line.map((p, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(steps, i + 1)]];
    const size = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const wide = half(i / steps);
    return [((a.y - b.y) / size) * wide, ((b.x - a.x) / size) * wide] as Point;
  });
  const skin = new Path2D();
  line.forEach((p, i) => skin.lineTo(p.x + sides[i][0], p.y + sides[i][1]));
  for (let i = steps; i >= 0; i--) skin.lineTo(line[i].x - sides[i][0], line[i].y - sides[i][1]);
  skin.closePath();
  const [nose, tip] = [line[0], line[steps]];
  const wash = (colour: string, much: (f: number) => number) => {
    const along = pen.createLinearGradient(nose.x, nose.y, tip.x, tip.y);
    for (let u = 0; u <= 1; u += 0.125) along.addColorStop(u, `rgb(${colour} / ${much(flat(u))})`);
    return along;
  };
  pen.strokeStyle = wash('24 17 11', (f) => 0.4 * (1 - f)); // its own shadow on its legs
  pen.lineWidth = long * 0.024;
  pen.stroke(skin);
  for (let i = 0; i < steps; i++) {
    const [p, q] = [line[i], line[i + 1]];
    const [x, y] = [(sides[i][0] + sides[i + 1][0]) / 2, (sides[i][1] + sides[i + 1][1]) / 2];
    const more = i < steps - 1 ? 1.5 : 1; // under the next, to leave no crack
    lay(pen, sheet, [(i / steps) * DOTS, 0, (DOTS / steps) * more, ROW], [p.x - x, p.y - y], [(q.x - p.x) * more, (q.y - p.y) * more], [2 * x, 2 * y]);
  }
  if (flat(0) || flat(1)) {
    pen.fillStyle = wash(paper, (f) => f);
    pen.fill(skin);
    pen.strokeStyle = wash(ink, (f) => f);
    pen.lineWidth = long * 0.005;
    pen.stroke(skin);
  }
  const neck = spine(0.05);
  return { x: nose.x, y: nose.y, way: Math.atan2(nose.y - neck.y, nose.x - neck.x) };
}

// Two jets of steam from the nose.
function snort(pen: Pen, nose: { x: number; y: number; way: number }, t: number, long: number) {
  for (let i = 0; i < 14; i++) {
    const own = t * 1.5 - (i % 7) * 0.07;
    if (own <= 0 || own >= 1) continue;
    const a = nose.way + (i < 7 ? 0.32 : -0.32) + Math.sin(i * 5.1) * 0.2;
    const far = long * (0.03 + 0.2 * Math.sqrt(own));
    pen.fillStyle = `rgb(236 222 192 / ${0.55 * (1 - own)})`;
    pen.beginPath();
    pen.arc(nose.x + Math.cos(a) * far, nose.y + Math.sin(a) * far, long * (0.012 + 0.04 * own), 0, 7);
    pen.fill();
  }
}

export function lizard(print: HTMLImageElement) {
  let canvas: HTMLElement | null = null;
  let seen = false;
  let waiting = 0;
  const wait = (least: number, most: number) => {
    clearTimeout(waiting);
    waiting = window.setTimeout(() => walk().catch(() => {}), (least + Math.random() * (most - least)) * 1000);
  };
  const home = () => {
    canvas?.remove();
    canvas = null;
  };
  async function walk() {
    if (canvas || !seen || document.hidden || !print.complete) return;
    const itself = await load('/lizard.webp');
    if (canvas || !seen) return;
    const frame = print.getBoundingClientRect();
    // The picture beside it, whichever side that is on today.
    const beside = [...document.querySelectorAll<HTMLImageElement>('.artwork img')]
      .filter((i) => i !== print)
      .map((i) => i.getBoundingClientRect())
      .filter((r) => r.width && r.top < frame.top + frame.height * 0.6 && r.bottom > frame.top + frame.height * 0.2)
      .find((r) => Math.abs(frame.left - r.right) < 60 || Math.abs(r.left - frame.right) < 60);
    if (!beside) return;
    const right = beside.left > frame.left;

    // On phones the row it is in scrolls sideways, and it must go along.
    const row = print.closest<HTMLElement>('.artist')!;
    const slides = getComputedStyle(row).display === 'flex';
    if (slides) row.style.position = 'relative';
    const host = slides ? row : document.body;
    const from = slides ? row.getBoundingClientRect() : { left: -scrollX, top: -scrollY };
    const out = frame.width * 0.72;
    const [w, h] = [frame.width + out, frame.height];
    const k = Math.min(2, devicePixelRatio || 1);
    const off = right ? 0 : out;
    const on = ([x, y]: Point): Point => [off + (x / SCAN[0]) * frame.width, (y / SCAN[1]) * frame.height];
    const mine = (canvas = document.createElement('div'));
    mine.setAttribute('aria-hidden', 'true');
    Object.assign(mine.style, {
      position: 'absolute', zIndex: '3', pointerEvents: 'none', width: `${w}px`, height: `${h}px`,
      left: `${frame.left - from.left - off + (slides ? row.scrollLeft : 0)}px`, top: `${frame.top - from.top}px`,
    });
    const layer = () => {
      const c = document.createElement('canvas');
      [c.width, c.height] = [Math.round(w * k), Math.round(h * k)];
      Object.assign(c.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
      mine.append(c);
      const pen = c.getContext('2d')!;
      pen.lineCap = pen.lineJoin = 'round';
      pen.imageSmoothingQuality = 'high';
      pen.setTransform(k, 0, 0, k, 0, 0);
      return pen;
    };
    const shape = new Path2D();
    for (const p of outline) shape.lineTo(...on(p));
    shape.closePath();
    const fine = frame.width / SCAN[0]; // one dot of the scan

    // What it leaves behind: blank paper, with the pattern still ruled on it. Where
    // it is lying down there is nothing to hide, and the print shows through.
    const gap = layer();
    const blank = (gone: CanvasGradient | null) => {
      gap.clearRect(0, 0, w, h);
      gap.fillStyle = `rgb(${paper})`;
      gap.fill(shape);
      gap.strokeStyle = `rgb(${ink})`;
      gap.lineWidth = 2 * fine;
      gap.stroke(shape);
      gap.lineWidth = 1.5 * fine;
      for (const [a, b] of pencil) {
        gap.beginPath();
        gap.moveTo(...on(a));
        gap.lineTo(...on(b));
        gap.stroke();
      }
      if (gone) rub(gap, gone);
    };
    const rub = (from: CanvasRenderingContext2D, gone: CanvasGradient) => {
      from.globalCompositeOperation = 'destination-out';
      from.fillStyle = gone;
      from.fillRect(0, 0, w, h);
      from.globalCompositeOperation = 'source-over';
    };

    const pen = layer();
    host.append(mine);
    const way = [...behind, HOME, ...(right ? toRight : toLeft), ...behind.slice(1), HOME, ...ahead];
    const { at, mark } = trail(way.map(([x, y]) => [off + x * frame.width, y * frame.height]));
    const long = frame.width * 0.235;
    const pace = frame.width * 0.15; // a second
    const [start, stop] = [mark(behind.length), mark(way.length - 1 - ahead.length)];
    // It stops where it is furthest from home.
    let pause = start;
    for (let s = start; s < stop; s += long / 20) if (Math.abs(at(s).x - at(start).x) > Math.abs(at(pause).x - at(start).x)) pause = s;
    let s = start;
    let rest = 0;
    let still = 0; // how long it has been at home, before or after
    let last = performance.now();
    const step = (now: number) => {
      if (canvas !== mine) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const [before, after] = [s === start, s >= stop];
      let down = 0;
      if (before || after) {
        still += dt;
        if (before) {
          down = Math.max(0, 1 - still / 1.8);
          if (!down) [s, still] = [start + 0.01, 0];
        } else down = Math.min(1, still / 2);
      } else if (s < pause || rest > 2.4) {
        const near = Math.min(s - start, stop - s) / long;
        s = Math.min(stop, s + pace * dt * Math.min(1, 0.3 + near * 2));
      } else rest += dt;
      if (after && down === 1) {
        home();
        if (seen) wait(50, 110);
        return;
      }
      pen.clearRect(0, 0, w, h);
      pen.canvas.style.filter = down < 1 ? `drop-shadow(${1.5 * (1 - down)}px ${2.5 * (1 - down)}px ${2 * (1 - down)}px rgb(20 12 0 / ${0.6 * (1 - down)}))` : '';
      // Head first, both up off the paper and down on to it.
      const flat = (u: number) => (down ? ease(down * 1.6 - 0.6 * (before ? 1 - u : u)) : 0);
      const nose = draw(pen, itself, at, s, long, flat, on);
      if (down) {
        const [a, b] = [back[0][1], back[back.length - 1][1]];
        const gone = pen.createLinearGradient(...on([a, 0]), ...on([b, 0]));
        for (let u = 0; u <= 1; u += 0.0625) gone.addColorStop((lain(u).x - a) / (b - a), `rgb(0 0 0 / ${ease(flat(u) * 2 - 1)})`);
        rub(pen, gone);
        blank(gone);
      } else if (before) blank(null);
      if (rest > 0.5 && rest <= 2.4) snort(pen, nose, (rest - 0.5) / 1.5, long);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  new IntersectionObserver(([entry]) => {
    seen = entry.intersectionRatio > 0.6;
    if (seen && !canvas) wait(5, 12);
    else if (!entry.isIntersecting) {
      clearTimeout(waiting);
      home();
    }
  }, { threshold: [0, 0.61] }).observe(print);
  addEventListener('resize', home);
}

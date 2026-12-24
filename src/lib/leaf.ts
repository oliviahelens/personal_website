// A leaf of paper as it turns. It is not a board on a hinge: the edge is lifted
// first and the rest peels up after it, it bellies over, and then the edge is the
// last to come to rest. It is drawn in small pieces that follow the bend.
type Pen = CanvasRenderingContext2D;
export type Turning = { front: HTMLCanvasElement; back: HTMLCanvasElement; way: 1 | -1; t: number; cuts: number };

const soft = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * u));
const BEND = 0.74;
// How the paper lies at time t, from the spine out: how far across, how high, and
// at what slope, all as parts of the page's width.
function lie(t: number, cuts: number) {
  t = Math.min(1, Math.max(0, t));
  const done = 1.2 * t - 0.2 * soft(t);
  const bend = BEND * Math.cos(Math.PI * t ** 1.2);
  const m = BEND / 2;
  const [x, z, a] = [[0], [0], [] as number[]];
  for (let i = 0; i < cuts; i++) {
    const s = (i + 0.5) / cuts;
    const belly = 0.12 * Math.sin(Math.PI * t) * Math.sin(2 * Math.PI * s);
    const slope = Math.PI * soft(-m + (1 + 2 * m) * done + bend * (s - 0.5) + belly);
    a.push(slope);
    x.push(x[i] + Math.cos(slope) / cuts);
    z.push(z[i] + Math.sin(slope) / cuts);
  }
  return { x, z, a };
}

// Where the eye is: above the book, and a little nearer its foot, where a reader sits.
const EYE = 4.6;
const LOW = 0.58;
// Draws a leaf hinged at (x, y), the top of the spine, on pages `wide` by `tall`.
export function drawLeaf(pen: Pen, { front, back, way, t, cuts }: Turning, x: number, y: number, wide: number, tall: number) {
  // The lower corner is taken hold of, and leads.
  const rows = cuts > 40 ? 7 : 5;
  const bends = Array.from({ length: rows + 1 }, (_, r) => lie(t * 1.055 - 0.055 * (1 - r / rows) ** 1.4, cuts));
  const [top, foot] = [bends[0], bends[rows]];
  const see = (part: typeof top, i: number, v: number) => {
    const near = EYE / (EYE - part.z[i]);
    return [x + way * part.x[i] * wide * near, y + tall * (LOW + (v - LOW) * near)];
  };

  // Its shadow, on whichever pages are under it. The light is from the left.
  const high = Math.max(...foot.z);
  if (high > 0.004) {
    for (const side of [-1, 1]) {
      let [reach, up] = [0, 0];
      for (let i = 0; i <= cuts; i++) {
        const at = side * (way * foot.x[i] + 0.34 * foot.z[i]);
        if (at > reach) [reach, up] = [at, foot.z[i]];
      }
      if (reach < 0.01) continue;
      const blur = 0.05 + up * 0.55;
      const end = Math.min(1.6, reach + blur * 0.6);
      const dark = 0.34 * Math.min(1, high * 5) * (1 - 0.55 * up);
      const shade = pen.createLinearGradient(x, 0, x + side * end * wide, 0);
      const from = Math.max(0, (reach - blur) / end);
      for (let k = 0; k <= 6; k++) shade.addColorStop(Math.min(1, from + ((1 - from) * k) / 6), `rgb(52 32 10 / ${dark * soft(1 - k / 6)})`);
      pen.fillStyle = shade;
      const w = Math.min(1, end) * wide;
      pen.fillRect(side > 0 ? x : x - w, y, w, tall);
    }
  }

  pen.save();
  const m = pen.getTransform();
  for (let i = 0; i < cuts; i++)
    for (let row = 0; row < rows; row++) {
      const [v0, v1] = [row / rows, (row + 1) / rows];
      const [p, q, r, o] = [see(bends[row], i, v0), see(bends[row], i + 1, v0), see(bends[row + 1], i, v1), see(bends[row + 1], i + 1, v1)];
      // The pieces are cut square, so each is let run on under the next just far
      // enough to cover its corners.
      const [ex, ey] = [Math.abs(p[0] - q[0] - r[0] + o[0]) / 4, Math.abs(p[1] - q[1] - r[1] + o[1]) / 4];
      // How a step across the page is seen, and a step down it, in this piece.
      const [ax, ay, dx, dy] = [((q[0] - p[0] + o[0] - r[0]) / 2) * cuts, ((q[1] - p[1] + o[1] - r[1]) / 2) * cuts, ((r[0] - p[0] + o[0] - q[0]) / 2) * rows, ((r[1] - p[1] + o[1] - q[1]) / 2) * rows];
      const facing = way * ax >= 0; // the side it was read on is still toward us
      const image = facing ? front : back;
      // Each side of the leaf has the spine at its own edge.
      const flip = facing ? way < 0 : way > 0;
      const [u0, u1] = [i / cuts, (i + 1) / cuts];
      const lu = Math.min(1.5 / cuts, (0.6 + ex) / Math.max(0.1, Math.abs(ax)));
      const lv = Math.min(0.02, (0.6 + ey) / Math.abs(dy));
      const [s0, s1, t0, t1] = [Math.max(0, u0 - lu), Math.min(1, u1 + lu), Math.max(0, v0 - lv), Math.min(1, v1 + lv)];
      const left = flip ? 1 - s1 : s0;
      const [mx, my] = [(p[0] + q[0] + r[0] + o[0]) / 4, (p[1] + q[1] + r[1] + o[1]) / 4];
      const [ox, oy] = [mx - (ax * (u0 + u1) + dx * (v0 + v1)) / 2, my - (ay * (u0 + u1) + dy * (v0 + v1)) / 2];
      pen.setTransform(m);
      if (flip) pen.transform(-ax, -ay, dx, dy, ox + ax, oy + ay);
      else pen.transform(ax, ay, dx, dy, ox, oy);
      pen.drawImage(image, left * image.width, t0 * image.height, (s1 - s0) * image.width, (t1 - t0) * image.height, left, t0, s1 - s0, t1 - t0);
      // Lit more or less as it leans to the light or away.
      const light = pen.createLinearGradient(0, v0, 0, v1);
      [bends[row].a[i], bends[row + 1].a[i]].forEach((slope, end) => {
        const lit = (facing ? 1 : -1) * (way * 0.42 * Math.sin(slope) + 0.9 * Math.cos(slope)) - 0.9;
        light.addColorStop(end, lit < 0 ? `rgb(58 36 12 / ${Math.min(0.42, -lit * 0.27)})` : `rgb(255 252 240 / ${Math.min(0.16, lit * 1.1)})`);
      });
      pen.fillStyle = light;
      pen.fillRect(left, t0, s1 - s0, t1 - t0);
    }
  // The edge of the sheet catches a line of light.
  pen.setTransform(m);
  pen.strokeStyle = `rgb(110 78 34 / ${0.4 * Math.min(1, high * 6)})`;
  pen.lineWidth = 0.8;
  pen.beginPath();
  bends.forEach((bend, row) => pen.lineTo(...(see(bend, cuts, row / rows) as [number, number])));
  pen.stroke();
  pen.restore();
}

// A blank page as it lies open: clouded, darker at its edges, and falling into
// shadow at the spine.
export function blank(side: 'left' | 'right', wide: number, tall: number, scale: number, paper: string, grit: HTMLCanvasElement) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.round(wide * scale), Math.round(tall * scale)];
  const pen = canvas.getContext('2d')!;
  pen.scale(canvas.width / wide, canvas.height / tall);
  pen.fillStyle = paper;
  pen.fillRect(0, 0, wide, tall);
  const [gx, gy] = side === 'left' ? [0, 0] : [120, 90];
  for (let x = gx - 360; x < wide; x += 360) for (let y = gy - 360; y < tall; y += 360) pen.drawImage(grit, x, y, 360, 360);
  pen.save();
  const middle = side === 'left' ? 0.6 : 0.4;
  pen.translate(wide * middle, tall / 2);
  pen.scale(wide * 1.2, tall * 0.9);
  const round = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
  round.addColorStop(0.62, 'rgb(140 92 32 / 0)');
  round.addColorStop(1, 'rgb(140 92 32 / 0.15)');
  pen.fillStyle = round;
  pen.fillRect(-2, -2, 4, 4);
  pen.restore();
  const fall = side === 'left' ? pen.createLinearGradient(0, 0, wide, 0) : pen.createLinearGradient(wide, 0, 0, 0);
  const stops = [[0, 120, 80, 20, 0.2], [0.05, 120, 80, 20, 0.05], [0.14, 120, 80, 20, 0], [0.58, 255, 253, 244, 0], [0.76, 255, 253, 244, 0.4], [0.9, 96, 64, 24, 0.13], [1, 60, 38, 14, 0.42]];
  stops.slice(1).forEach((to, i) => {
    const from = stops[i];
    for (let k = 0; k <= 8; k++) {
      const part = k / 8;
      const a = from[4] * (1 - part) + to[4] * part;
      const [r, g, b] = [1, 2, 3].map((c) => (a ? (from[c] * from[4] * (1 - part) + to[c] * to[4] * part) / a : from[c]));
      fall.addColorStop(Math.min(1, from[0] + (to[0] - from[0]) * part), `rgb(${r} ${g} ${b} / ${a})`);
    }
  });
  pen.fillStyle = fall;
  pen.fillRect(0, 0, wide, tall);
  return canvas;
}

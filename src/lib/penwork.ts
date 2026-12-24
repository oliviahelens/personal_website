// The fine red and blue penwork about a great letter. It is all one plant: a stem
// comes in from the edge, winds over and ends in a leaf or a bud, and the next
// springs from its back and winds the other way, until the space is full.
type Random = () => number;
type Pen = CanvasRenderingContext2D;
type Point = [number, number];
const apart = (x: number, y: number) => Math.sqrt(x * x + y * y);

// A line that swells and thins as a quill does.
export function quill(pen: Pen, points: Point[], from: number, to: number) {
  const n = points.length - 1;
  const [one, two]: Point[][] = [[], []];
  points.forEach(([x, y], i) => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(n, i + 1)]];
    const long = apart(b[0] - a[0], b[1] - a[1]) || 1;
    const half = (from + (to - from) * (i / n)) / 2;
    one.push([x - ((b[1] - a[1]) / long) * half, y + ((b[0] - a[0]) / long) * half]);
    two.push([x + ((b[1] - a[1]) / long) * half, y - ((b[0] - a[0]) / long) * half]);
  });
  pen.beginPath();
  for (const [x, y] of [...one, ...two.reverse()]) pen.lineTo(x, y);
  pen.closePath();
  pen.fill();
}

// One touch of the pen: a leaf that is broadest near its foot and hooks at the tip.
export function touch(pen: Pen, x: number, y: number, way: number, long: number, bend: number, fat = 0.36) {
  const [c, s] = [Math.cos(way), Math.sin(way)];
  const at = (u: number, v: number): Point => [x + (c * u - s * v) * long, y + (s * u + c * v) * long];
  pen.beginPath();
  pen.moveTo(x, y);
  pen.bezierCurveTo(...at(0.12, -fat * 0.75), ...at(0.62, -fat * 0.62 + bend * 0.3), ...at(1, bend));
  pen.bezierCurveTo(...at(0.7, fat * 0.42 + bend * 0.45), ...at(0.2, fat * 0.72), x, y);
  pen.fill();
}

// What a stem ends in.
export function tip(pen: Pen, x: number, y: number, way: number, size: number, side: number, kind: number, hair: number) {
  if (kind < 0.5) {
    // half a palmette, its lobes longest in the middle and all leaning one way
    const lobes = size > hair * 7 ? 5 : 3;
    for (let i = 0; i < lobes; i++) {
      const k = i / (lobes - 1);
      touch(pen, x, y, way + side * (-0.75 + k * 2.3), size * (0.72 + 0.42 * Math.sin(Math.PI * (0.2 + k * 0.65))), side * 0.26, 0.27);
    }
  } else if (kind < 0.8) {
    // a bud between two sepals
    touch(pen, x, y, way, size * 1.15, side * 0.08, 0.5);
    for (const off of [-1, 1]) touch(pen, x, y, way + off * 0.85, size * 0.85, off * 0.42, 0.24);
  } else {
    // three berries
    for (const off of [-0.8, 0, 0.8]) {
      const [u, v] = [x + Math.cos(way + off) * size * 0.68, y + Math.sin(way + off) * size * 0.68];
      quill(pen, [[x, y], [u, v]], hair * 0.8, hair * 0.6);
      pen.beginPath();
      pen.arc(u, v, size * 0.24, 0, 7);
      pen.fill();
    }
  }
}

type Curl = { x: number; y: number; r: number; spin: number; from: number; turns: number };
const on = ({ x, y, r, spin, from, turns }: Curl, k: number): Point => {
  const far = r * (0.95 - 0.6 * k ** 0.85);
  const a = from + spin * k * turns * 2 * Math.PI;
  return [x + Math.cos(a) * far, y + Math.sin(a) * far];
};
const heading = (curl: Curl, k: number) => {
  const [a, b] = [on(curl, Math.max(0, k - 0.01)), on(curl, Math.min(1, k + 0.01))];
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
};
const bridge = (a: Point, wayA: number, b: Point, wayB: number): Point[] => {
  const pull = apart(b[0] - a[0], b[1] - a[1]) * 0.42;
  const [p, q] = [[a[0] + Math.cos(wayA) * pull, a[1] + Math.sin(wayA) * pull], [b[0] - Math.cos(wayB) * pull, b[1] - Math.sin(wayB) * pull]];
  return Array.from({ length: 11 }, (_, i) => {
    const [t, u] = [i / 10, 1 - i / 10];
    return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * p[k] + 3 * u * t * t * q[k] + t * t * t * b[k]) as Point;
  });
};

// Fills the square at (l, t) wherever `inside` says there is no letter.
export function penwork(pen: Pen, l: number, t: number, box: number, inside: (x: number, y: number) => boolean, hair: number, chance: Random) {
  // How far each spot is from anything already drawn.
  const n = 56;
  const cell = box / n;
  const room = new Float32Array(n * n);
  const spot = (i: number): Point => [l + ((i % n) + 0.5) * cell, t + (Math.floor(i / n) + 0.5) * cell];
  const solid = room.map((_, i) => (inside(...spot(i)) ? 1 : 0));
  const rim = Array.from(solid.keys()).filter((i) => solid[i] && [1, -1, n, -n].some((d) => solid[i + d] === 0)).map(spot);
  const margin = box * 0.045;
  for (let i = 0; i < n * n; i++) {
    const [x, y] = spot(i);
    let near = Math.min(x - l, y - t, l + box - x, t + box - y) - margin;
    if (solid[i]) near = -1;
    else if (near > 0) {
      let least = Infinity;
      for (let k = 0; k < rim.length; k++) {
        const [dx, dy] = [rim[k][0] - x, rim[k][1] - y];
        const d = dx * dx + dy * dy;
        if (d < least) least = d;
      }
      near = Math.min(near, Math.sqrt(least) - box * 0.034);
    }
    room[i] = near;
  }
  const letter = room.slice();
  const take = (x: number, y: number, r: number) => {
    for (let row = 0, i = 0; row < n; row++) {
      const dy = t + (row + 0.5) * cell - y;
      for (let col = 0; col < n; col++, i++) {
        const dx = l + (col + 0.5) * cell - x;
        const d = apart(dx, dy) - r;
        if (d < room[i]) room[i] = d;
      }
    }
  };
  const clear = (a: Point, b: Point) => {
    for (let k = 1; k < 9; k++) {
      const [x, y] = [a[0] + ((b[0] - a[0]) * k) / 9, a[1] + ((b[1] - a[1]) * k) / 9];
      if (letter[Math.floor((y - t) / cell) * n + Math.floor((x - l) / cell)] < -box * 0.012) return false;
    }
    return true;
  };

  const curls: Curl[] = [];
  const stems: { x: number; y: number; way: number }[] = [];
  const least = Math.max(box * 0.05, hair * 5.5);
  const most = box * 0.15;
  for (let count = 0; count < 60; count++) {
    // The next curl: as large as will fit, and close by one it can spring from.
    let [best, score, parent]: [number, number, Curl | undefined] = [-1, 0, undefined];
    for (let i = 0; i < n * n; i++) {
      if (room[i] < least) continue;
      const r = Math.min(most, room[i]);
      if (r < score) continue;
      const at = spot(i);
      let [gap, by]: [number, Curl | undefined] = [box * 0.2, undefined];
      for (const c of curls) {
        const g = apart(c.x - at[0], c.y - at[1]) - c.r - r;
        if (g < gap && g < r && c.r > r * 0.6 && clear(at, [c.x, c.y])) [gap, by] = [g, c];
      }
      const worth = r - gap * 0.45 + chance() * box * 0.006;
      if (worth > score || best < 0) [best, score, parent] = [i, worth, by];
    }
    if (best < 0) break;
    const [x, y] = spot(best);
    const r = Math.min(most * (0.86 + chance() * 0.14), room[best]);
    const curl: Curl = { x, y, r, spin: parent ? -parent.spin : chance() < 0.5 ? 1 : -1, from: 0, turns: 0.95 + chance() * 0.3 };
    let lead: Point[];
    const broad = hair * (r > box * 0.09 ? 2.1 : 1.6);
    if (parent) {
      // Off the back of the last, a little before the two come closest.
      const toward = Math.atan2(y - parent.y, x - parent.x);
      let turn = ((toward - parent.from) * parent.spin) % (2 * Math.PI);
      if (turn < 0) turn += 2 * Math.PI;
      const k = Math.max(0.02, Math.min(0.8, (turn - 0.75) / (parent.turns * 2 * Math.PI)));
      curl.from = toward + Math.PI + curl.spin * 0.55;
      lead = bridge(on(parent, k), heading(parent, k), on(curl, 0), heading(curl, 0));
    } else {
      // In from the nearest edge.
      const edges: Point[] = [[l + margin * 0.7, y], [l + box - margin * 0.7, y], [x, t + margin * 0.7], [x, t + box - margin * 0.7], ...rim];
      const foot = edges.reduce((a, b) => (apart(b[0] - x, b[1] - y) < apart(a[0] - x, a[1] - y) ? b : a));
      const toward = Math.atan2(foot[1] - y, foot[0] - x);
      curl.from = toward + curl.spin * 0.9;
      lead = bridge(foot, toward + Math.PI + curl.spin * 0.9, on(curl, 0), heading(curl, 0));
    }
    const line = Array.from({ length: 34 }, (_, i) => on(curl, i / 33));
    quill(pen, [...lead, ...line.slice(1)], broad, hair * 0.75);
    // Leaves along the inside of the bend, smaller as it closes.
    const size = r * 0.4;
    for (const k of r > box * 0.085 ? [0.16, 0.36, 0.56] : [0.3]) touch(pen, ...on(curl, k + chance() * 0.06), heading(curl, k) + curl.spin * 0.75, size * (1.05 - k * 0.6), curl.spin * 0.3, 0.3);
    tip(pen, ...on(curl, 1), heading(curl, 1) + curl.spin * 0.5, r * 0.36, curl.spin, chance(), hair);
    curls.push(curl);
    lead.forEach(([u, v], i) => i % 3 === 0 && take(u, v, hair * 2));
    take(x, y, r + hair * 0.7);
    for (let i = 0; i <= 12; i++) stems.push({ x: on(curl, i / 20)[0], y: on(curl, i / 20)[1], way: heading(curl, i / 20) });
  }

  // Leaves, from the nearest stem into whatever corners are left.
  for (let count = 0; count < 70 && stems.length; count++) {
    let best = 0;
    for (let i = 1; i < n * n; i++) if (room[i] > room[best]) best = i;
    const wide = room[best];
    if (wide < Math.max(box * 0.013, hair * 1.3)) break;
    const [x, y] = spot(best);
    const reach = stems.filter((s) => apart(s.x - x, s.y - y) < box * 0.16 && clear([x, y], [s.x, s.y]));
    take(x, y, wide * 0.9);
    if (!reach.length) continue;
    // One that the stem's own direction would carry toward it, if there is one.
    const cost = (s: { x: number; y: number; way: number }) => apart(s.x - x, s.y - y) - box * 0.02 * Math.cos(Math.atan2(y - s.y, x - s.x) - s.way);
    const s = reach.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    const far = apart(s.x - x, s.y - y);
    const way = Math.atan2(y - s.y, x - s.x);
    const side = Math.sin(way - s.way) > 0 ? 1 : -1;
    const long = far + wide * 0.75;
    if (wide > box * 0.028) {
      quill(pen, bridge([s.x, s.y], s.way + side * 0.5, [s.x + Math.cos(way) * far * 0.62, s.y + Math.sin(way) * far * 0.62], way), hair * 1.2, hair * 0.8);
      tip(pen, s.x + Math.cos(way) * far * 0.6, s.y + Math.sin(way) * far * 0.6, way, Math.min(wide * 1.25, long * 0.5), side, chance() * 0.8, hair);
    } else touch(pen, s.x, s.y, way - side * 0.12, long, side * 0.16, Math.min(0.42, (wide * 1.1) / long));
    // Nothing else grows across it.
    for (const k of [0.3, 0.6, 0.95]) take(s.x + Math.cos(way) * long * k, s.y + Math.sin(way) * long * k, wide * 0.8 + hair);
  }
}

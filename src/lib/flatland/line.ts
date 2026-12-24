import { css, mix, palette, random, type Land, type Point } from './common';

// Lineland: one dimension, seen from inside as a point. In the book its men are
// lines with an eye at each end, its women are points, and nobody can ever pass
// anybody else.
type Being = { name: string; half: number; x: number; dx: number };

const WIDE = 100;
const FOG = 16;
const GAP = 0.8;

export function line(): Land {
  const make = (name: string, half: number, x: number): Being => ({ name, half, x, dx: random(1.5, 2.5) * (Math.random() < 0.5 ? -1 : 1) });
  const me = make('', 5, 41);
  const others = [
    make('Line, a man', 3.4, 6),
    make('Point, a woman', 0, 17),
    make('Line, a man', 2.6, 26),
    make('Point, a woman', 0, 63),
    make('Line, a man', 4, 76),
    make('Line, a man', 2.2, 92),
  ];

  // A square that drifts sideways through the line. Lineland only ever has the
  // stretch of it that crosses: from nowhere, longer, shorter, gone.
  const SIDE = 9;
  const corners: Point[] = [0, 1, 2, 3].map((i) => {
    const a = 0.3 + (i * Math.PI) / 2;
    return [Math.cos(a) * SIDE, Math.sin(a) * SIDE];
  });
  const square = make('Square, passing through', 0, 0);
  let [across, middle] = [Infinity, 0]; // how far below the line its middle is, and how far along
  let crossing = false;

  const all = () => [...others, me, ...(crossing ? [square] : [])].sort((a, b) => a.x - b.x);

  // Everyone keeps their place in the row and their distance. The one in the
  // middle of things stays put, and the rest shuffle along.
  function settle(row: Being[], fixed: number) {
    const least = (i: number) => row[i].half + row[i + 1].half + GAP;
    for (let i = fixed; i < row.length - 1; i++) row[i + 1].x = Math.max(row[i + 1].x, row[i].x + least(i));
    for (let i = fixed; i > 0; i--) row[i - 1].x = Math.min(row[i - 1].x, row[i].x - least(i - 1));
    row.forEach((s, i) => {
      if (i) s.x = Math.max(s.x, row[i - 1].x + least(i - 1));
      else s.x = Math.max(s.x, s.half);
    });
    for (let i = row.length - 1; i >= 0; i--)
      row[i].x = Math.min(row[i].x, i === row.length - 1 ? WIDE - row[i].half : row[i + 1].x - least(i));
  }

  return {
    visit() {
      if (across < SIDE + 2) return;
      // It comes down in the roomier of the two gaps beside you.
      const row = all();
      const i = row.indexOf(me);
      const left = i ? row[i - 1].x + row[i - 1].half : 0;
      const right = row[i + 1] ? row[i + 1].x - row[i + 1].half : WIDE;
      middle = me.x - left > right - me.x ? (left + me.x - me.half) / 2 : (right + me.x + me.half) / 2;
      across = -SIDE - 2;
    },
    step(dt, hands) {
      if (across < SIDE + 2) {
        across += dt * 2.6;
        const cuts: number[] = [];
        corners.forEach(([x, y], i) => {
          const [u, v] = corners[(i + 1) % 4];
          const [a, b] = [y + across, v + across];
          if (a * b < 0) cuts.push(middle + x + ((u - x) * a) / (a - b));
        });
        crossing = cuts.length === 2;
        if (crossing) {
          square.x = (cuts[0] + cuts[1]) / 2;
          square.half = Math.abs(cuts[0] - cuts[1]) / 2;
        }
      } else crossing = false;

      if (!hands.calm) {
        const row = all();
        row.forEach((s, i) => {
          if (s === me || s === square) return;
          s.x += s.dx * dt;
          const [before, after] = [row[i - 1], row[i + 1]];
          if (s.x - s.half < (before ? before.x + before.half + GAP : 0)) s.dx = Math.abs(s.dx);
          if (s.x + s.half > (after ? after.x - after.half - GAP : WIDE)) s.dx = -Math.abs(s.dx);
        });
      }

      let walk = 0;
      if (hands.goal) walk = Math.max(-1, Math.min(1, hands.goal[0] * WIDE - me.x));
      else if (hands.steer !== null) walk = Math.sign(hands.steer);
      if (hands.keys.has('ArrowLeft')) walk -= 1;
      if (hands.keys.has('ArrowRight')) walk += 1;
      me.x += walk * 15 * dt;

      const row = all();
      const i = row.indexOf(me);
      const [before, after] = [row[i - 1], row[i + 1]];
      const low = before ? before.x + before.half + me.half + GAP : me.half;
      const high = after ? after.x - after.half - me.half - GAP : WIDE - me.half;
      if (me.x < low && before && (walk < 0 || before === square)) hands.feel(before.name);
      if (me.x > high && after && (walk > 0 || after === square)) hands.feel(after.name);
      if (low <= high) me.x = Math.max(low, Math.min(high, me.x));
      settle(row, row.indexOf(crossing ? square : me));
    },
    draw(eye, plan, { bg, fg, rule, accent, poppy, painted }) {
      const row = all();
      const i = row.indexOf(me);
      const ink = (s: Being, end: number) => (painted ? palette[(others.indexOf(s) * 2 + end + 6) % palette.length] : fg);

      // One point to the left, one to the right: all there is to see.
      const view = eye.getContext('2d')!;
      view.clearRect(0, 0, eye.width, eye.height);
      const dot = eye.height * 0.075;
      const look = (s: Being | undefined, side: number) => {
        if (!s) return;
        const far = Math.abs(s.x - me.x) - s.half - me.half;
        view.fillStyle = css(mix(bg, ink(s, side < 0 ? 1 : 0), Math.exp(-far / FOG)));
        view.beginPath();
        view.arc(eye.width * (0.5 + side * 0.25), eye.height / 2, dot, 0, 7);
        view.fill();
      };
      look(row[i - 1], -1);
      look(row[i + 1], 1);

      const top = plan.getContext('2d')!;
      const k = plan.width / WIDE;
      const mid = plan.height / k / 2;
      top.setTransform(k, 0, 0, k, 0, 0);
      top.clearRect(0, 0, WIDE, mid * 2);
      top.lineCap = 'butt';
      top.strokeStyle = css(rule);
      top.lineWidth = 0.3;
      top.beginPath();
      top.moveTo(0, mid);
      top.lineTo(WIDE, mid);
      top.stroke();

      // What each eye can see: along the line, as far as the next being.
      for (const side of [-1, 1]) {
        const next = row[i + side];
        const from = me.x + side * me.half;
        const to = next ? next.x - side * next.half : side < 0 ? 0 : WIDE;
        const glow = top.createLinearGradient(from, 0, from + side * 45, 0);
        glow.addColorStop(0, css(accent, 0.75));
        glow.addColorStop(1, css(accent, 0));
        top.strokeStyle = glow;
        top.lineWidth = 1.1;
        top.beginPath();
        top.moveTo(from, mid);
        top.lineTo(to, mid);
        top.stroke();
      }
      if (across < SIDE + 2) {
        top.beginPath();
        for (const [x, y] of corners) top.lineTo(middle + x, mid + y + across);
        top.closePath();
        top.fillStyle = css(rule, 0.55);
        top.fill();
        top.strokeStyle = css(fg, 0.35);
        top.lineWidth = 0.4;
        top.stroke();
      }
      for (const s of row) {
        const [a, b] = [s.x - s.half, s.x + s.half];
        if (s.half) {
          top.lineWidth = 1.3;
          const paint = top.createLinearGradient(a, 0, b, 0);
          paint.addColorStop(0.5, css(s === me ? poppy : ink(s, 0)));
          paint.addColorStop(0.5, css(s === me ? poppy : ink(s, 1)));
          top.strokeStyle = paint;
          top.beginPath();
          top.moveTo(a, mid);
          top.lineTo(b, mid);
          top.stroke();
        } else {
          top.fillStyle = css(ink(s, 0));
          top.beginPath();
          top.arc(s.x, mid, 0.95, 0, 7);
          top.fill();
        }
        if (s !== me) continue;
        top.fillStyle = css(bg);
        for (const x of [a + 0.7, b - 0.7]) {
          top.beginPath();
          top.arc(x, mid, 0.36, 0, 7);
          top.fill();
        }
      }
    },
  };
}

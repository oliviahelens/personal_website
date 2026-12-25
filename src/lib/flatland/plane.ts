import { body, css, mill, mix, palette, shoulder, stroll, within, type Body, type Land, type Point } from './common';

// Flatland itself: two dimensions, seen from inside as a line.
type Shape = Body & { corners: Point[]; plain?: boolean };

const WIDE = 100; // across; its depth follows the shape of the canvas
const SIGHT = 2; // how wide the eye sees, in radians
const FOG = 30; // how far off a thing fades to about a third
const REACH = 62; // how far the glow on the plan runs

const regular = (sides: number): Point[] =>
  Array.from({ length: sides }, (_, i) => [Math.cos((i * 2 * Math.PI) / sides), Math.sin((i * 2 * Math.PI) / sides)]);

const outline = (s: Shape): Point[] => {
  const [c, n] = [Math.cos(s.facing) * s.radius, Math.sin(s.facing) * s.radius];
  return s.corners.map(([x, y]) => [s.x + x * c - y * n, s.y + x * n + y * c]);
};

// How far along a ray a side is, if the ray meets it.
function meet([ox, oy]: Point, [vx, vy]: Point, [ax, ay]: Point, [bx, by]: Point) {
  const [ex, ey] = [bx - ax, by - ay];
  const cross = vx * ey - vy * ex;
  if (Math.abs(cross) < 1e-9) return Infinity;
  const far = ((ax - ox) * ey - (ay - oy) * ex) / cross;
  const along = ((ax - ox) * vy - (ay - oy) * vx) / cross;
  return far > 0 && along >= 0 && along <= 1 ? far : Infinity;
}
function touching(a: Shape, b: Shape) {
  if (Math.hypot(a.x - b.x, a.y - b.y) > a.radius + b.radius) return false;
  const [p, q] = [outline(a), outline(b)];
  return p.some((from, i) => {
    const to = p[(i + 1) % p.length];
    return q.some((c, j) => meet(from, [to[0] - from[0], to[1] - from[1]], c, q[(j + 1) % q.length]) <= 1);
  });
}

// `king` is the point from Pointland, if he is being carried. The wall on the right
// is thin, and with him in hand there is a way `through` it.
export function plane(king: { held: boolean }, through: () => void): Land {
  // The ranks are the book's: the more sides, the higher, and a priest has so
  // many that he passes for a circle. In the Colour Revolt everyone painted
  // their sides except the women and the priests.
  const make = (name: string, radius: number, corners: Point[], x: number, y: number, plain = false): Shape =>
    ({ ...body(name, radius, x * WIDE, y), corners, plain });
  const others = [
    make('Line, a woman', 4.6, [[1, 0], [-1, 0]], 0.62, 0.2, true),
    make('Isosceles triangle, a soldier', 5, [[1, 0], [-0.85, 0.36], [-0.85, -0.36]], 0.86, 0.72),
    make('Isosceles triangle, a soldier', 5, [[1, 0], [-0.85, 0.3], [-0.85, -0.3]], 0.12, 0.2),
    make('Equilateral triangle, a tradesman', 5, regular(3), 0.55, 0.52),
    make('Square, a gentleman', 5, regular(4), 0.33, 0.82),
    make('Pentagon, a gentleman', 5.4, regular(5), 0.82, 0.38),
    make('Hexagon, a noble', 5.8, regular(6), 0.4, 0.2),
    make('Circle, a priest', 6, regular(60), 0.64, 0.84, true),
  ];
  const me = make('', 4.4, regular(4), 0.17, 0.55);
  me.facing = 0;
  let deep = 0;
  let hum = 0;

  // The visitor from the third dimension: all Flatland ever sees of it is the
  // slice where it meets the plane, a point that swells to a circle and goes.
  const sphere = make('Sphere, passing through', 0, regular(60), 0, 0, true);
  let height = Infinity; // of its middle above the plane, in its own radii
  const here = () => Math.abs(height) < 1;
  const all = () => (here() ? [...others, sphere] : others);

  return {
    visit() {
      if (here()) return;
      height = 0.9999;
      sphere.x = within(me.x + Math.cos(me.facing) * 27, WIDE, 12);
      sphere.y = within(me.y + Math.sin(me.facing) * 27, deep, 12);
    },
    step(dt, hands) {
      if (!deep) return;
      if (here()) {
        height -= dt / 4.5;
        sphere.radius = 11 * Math.sqrt(Math.max(0, 1 - height * height));
      }
      if (!hands.calm) mill(others, [...all(), me], WIDE, deep, dt);
      if (here()) for (const s of [...others, me]) if (shoulder(s, sphere, WIDE, deep) && s === me) hands.feel(sphere.name);
      for (const s of others) [s.x, s.y] = [within(s.x, WIDE, s.radius), within(s.y, deep, s.radius)];
      stroll(me, hands, WIDE, deep, dt, all(), touching as (a: Body, b: Body) => boolean);
      hum += hands.calm ? 0 : dt;
      if (king.held && me.x > WIDE - me.radius - 0.01) {
        [me.x, me.facing] = [WIDE - 14, Math.PI]; // for the way back
        through();
      }
    },
    draw(eye, plan, { bg, fg, rule, accent, poppy, painted }) {
      if (plan.width) {
        const now = (WIDE * plan.height) / plan.width;
        for (const s of [...others, me]) s.y *= now / (deep || 1);
        deep = now;
      }
      const solids = all().map((s) => ({ p: outline(s), plain: s.plain }));
      const from: Point = [me.x + Math.cos(me.facing) * me.radius, me.y + Math.sin(me.facing) * me.radius];
      const ink = (plain: boolean | undefined, side: number) => (painted && !plain ? palette[side % palette.length] : fg);

      // Look along every column of the line. A side dims with distance, as it
      // does in Flatland's fog, which is all that tells a corner from a curve.
      const line = eye.getContext('2d')!;
      const row = line.createImageData(eye.width, 1);
      const seen: Point[] = [];
      for (let i = 0; i < eye.width; i++) {
        const at = me.facing + (i / eye.width - 0.5) * SIGHT;
        const ray: Point = [Math.cos(at), Math.sin(at)];
        let far = Infinity;
        let colour = fg;
        for (const { p, plain } of solids)
          for (let j = 0; j < (p.length === 2 ? 1 : p.length); j++) {
            const d = meet(from, ray, p[j], p[(j + 1) % p.length]);
            if (d < far) [far, colour] = [d, ink(plain, j)];
          }
        row.data.set([...mix(bg, colour, Math.exp(-far / FOG)), 255], i * 4);
        if (i % 3 === 0 || i === eye.width - 1) {
          const reach = Math.min(far, REACH);
          seen.push([from[0] + ray[0] * reach, from[1] + ray[1] * reach]);
        }
      }
      line.clearRect(0, 0, eye.width, eye.height);
      const thick = Math.round(eye.height * 0.16);
      for (let y = 0; y < thick; y++) line.putImageData(row, 0, Math.round((eye.height - thick) / 2) + y);

      const top = plan.getContext('2d')!;
      const k = plan.width / WIDE;
      top.setTransform(k, 0, 0, k, 0, 0);
      top.clearRect(0, 0, WIDE, deep);
      const light = top.createRadialGradient(...from, 0, ...from, REACH);
      light.addColorStop(0, css(accent, 0.4));
      light.addColorStop(1, css(accent, 0));
      top.fillStyle = light;
      top.beginPath();
      top.moveTo(...from);
      for (const p of seen) top.lineTo(...p);
      top.fill();

      top.lineJoin = top.lineCap = 'round';
      top.lineWidth = 0.55;
      const trace = (p: Point[]) => {
        top.beginPath();
        p.forEach((c) => top.lineTo(...c));
        top.closePath();
      };
      for (const { p, plain } of solids) {
        trace(p);
        top.fillStyle = css(rule);
        top.fill();
        top.strokeStyle = css(fg);
        if (!painted || plain) top.stroke();
        else
          p.forEach((c, j) => {
            top.strokeStyle = css(ink(plain, j));
            top.beginPath();
            top.moveTo(...c);
            top.lineTo(...p[(j + 1) % p.length]);
            top.stroke();
          });
      }
      trace(outline(me));
      top.fillStyle = css(poppy);
      top.fill();
      top.fillStyle = css(bg);
      top.beginPath();
      top.arc(me.x + Math.cos(me.facing) * me.radius * 0.62, me.y + Math.sin(me.facing) * me.radius * 0.62, 0.75, 0, 7);
      top.fill();
      if (!king.held) return;
      top.fillStyle = css(poppy);
      top.beginPath();
      top.arc(me.x - Math.cos(me.facing) * (me.radius + 1.6), me.y - Math.sin(me.facing) * (me.radius + 1.6), 0.75, 0, 7);
      top.fill();
      top.fillStyle = css(fg, 0.35 + 0.25 * Math.sin(hum * 7) * Math.sin(hum * 2.3));
      top.fillRect(WIDE - 0.7, 0, 0.7, deep);
    },
  };
}

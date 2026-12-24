import { body, css, mill, mix, palette, shoulder, stroll, within, type Body, type Land, type Point, type RGB } from './common';

// Spaceland: three dimensions, seen from inside as a flat picture.
type Vector = [number, number, number];
type Face = { corners: Vector[]; out: Vector };
type Solid = Body & { corners: Vector[]; faces: number[][]; tints: number[]; tilt: number };

const WIDE = 110;
const EYE = 8.5; // how high the eye is
const FLOAT = 7.5; // and the middles of the solids
const FOG = 85;
const NEAR = 1;

const add = (a: Vector, b: Vector, by = 1): Vector => [a[0] + b[0] * by, a[1] + b[1] * by, a[2] + b[2] * by];
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vector): Vector => add([0, 0, 0], a, 1 / (Math.hypot(...a) || 1));
const middle = (p: Vector[]) => p.reduce((sum, c) => add(sum, c, 1 / p.length), [0, 0, 0] as Vector);
const sun = unit([-0.5, -0.6, 0.62]);

// The faces of whatever solid has these corners: every plane through three of
// them that has all the others on one side.
function faces(p: Vector[]): number[][] {
  const found = new Map<string, number[]>();
  for (let i = 0; i < p.length; i++)
    for (let j = i + 1; j < p.length; j++)
      for (let k = j + 1; k < p.length; k++) {
        const normal = cross(add(p[j], p[i], -1), add(p[k], p[i], -1));
        if (Math.hypot(...normal) < 1e-7) continue;
        let out = unit(normal);
        const sides = p.map((c) => dot(add(c, p[i], -1), out));
        if (sides.some((s) => s > 1e-5) && sides.some((s) => s < -1e-5)) continue;
        if (sides.some((s) => s > 1e-5)) out = [-out[0], -out[1], -out[2]];
        const on = p.map((_, n) => n).filter((n) => Math.abs(sides[n]) < 1e-5);
        const c = middle(on.map((n) => p[n]));
        const u = unit(add(p[on[0]], c, -1));
        const v = cross(out, u);
        const angle = (n: number) => Math.atan2(dot(add(p[n], c, -1), v), dot(add(p[n], c, -1), u));
        found.set(on.join(), on.sort((a, b) => angle(a) - angle(b)));
      }
  return [...found.values()];
}

const g = (1 + Math.sqrt(5)) / 2;
const signs = (v: number[]): Vector[] =>
  v.reduce<number[][]>((all, x) => all.flatMap((a) => (x ? [[...a, x], [...a, -x]] : [[...a, 0]])), [[]]) as Vector[];
const turns = ([a, b, c]: number[]) => [[a, b, c], [b, c, a], [c, a, b]].flatMap(signs);
const forms: Record<string, Vector[]> = {
  Tetrahedron: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
  Cube: signs([1, 1, 1]),
  Octahedron: turns([1, 0, 0]),
  Dodecahedron: [...signs([1, 1, 1]), ...turns([0, 1 / g, g])],
  Icosahedron: turns([0, 1, g]),
  Sphere: [],
};

// A four-dimensional cube, standing on one corner, sinks through our space. All
// we ever have of it is the slice where it meets us: a point, a pyramid, an
// octahedron, a pyramid, a point. Each slice is where its 32 edges cross.
const hyper = signs([1, 1, 1, 1]) as unknown as number[][];
const axes = [[1, 1, -1, -1], [1, -1, 1, -1], [1, -1, -1, 1]];
function slice(level: number): Vector[] {
  const cuts = new Map<string, Vector>();
  for (const v of hyper)
    for (let i = 0; i < 4; i++) {
      if (v[i] > 0) continue;
      const up = (level - v.reduce((a, b) => a + b, 0)) / 2;
      if (up < 0 || up > 1) continue;
      const at = v.map((x, n) => (n === i ? x + 2 * up : x));
      const p = axes.map((a) => a.reduce((sum, x, n) => sum + (x * at[n]) / 2, 0)) as Vector;
      cuts.set(p.map((x) => (Math.round(x * 1e4) || 0)).join(), p);
    }
  return [...cuts.values()];
}

export function space(): Land {
  const make = (name: string, radius: number, x: number, y: number): Solid => {
    const corners = (forms[name] ?? []).map(unit);
    const sides = faces(corners);
    const start = Object.keys(forms).indexOf(name);
    return { ...body(name, radius, x * WIDE, y * WIDE), corners, faces: sides, tints: sides.map((_, i) => i + start), tilt: Math.random() * 6 };
  };
  const others = [
    make('Tetrahedron', 7, 0.44, 0.34),
    make('Cube', 7, 0.5, 0.74),
    make('Octahedron', 6.5, 0.78, 0.56),
    make('Dodecahedron', 6.5, 0.8, 0.86),
    make('Icosahedron', 6.5, 0.74, 0.14),
    make('Sphere', 6, 0.58, 0.5),
  ];
  const me = body('', 3, 0.1 * WIDE, 0.5 * WIDE);
  me.facing = 0;

  const guest = make('Hypercube, passing through', 0, 0, 0);
  let level = -Infinity; // where the slice cuts it, from one corner, 4, to the opposite, -4
  const here = () => Math.abs(level) < 4;
  const all = () => (here() ? [...others, guest] : others);

  return {
    visit() {
      if (here()) return;
      level = 3.999;
      guest.x = within(me.x + Math.cos(me.facing) * 32, WIDE, 12);
      guest.y = within(me.y + Math.sin(me.facing) * 32, WIDE, 12);
    },
    step(dt, hands) {
      if (here()) {
        level -= dt * 0.75;
        const cut = here() ? slice(level) : [];
        guest.radius = cut.length ? 5 * Math.max(...cut.map((c) => Math.hypot(...c))) : 0;
        guest.corners = cut.map((c) => add([0, 0, 0], c, 5 / (guest.radius || 1)));
        guest.faces = faces(guest.corners);
        // Each face is one of the hypercube's eight cells, told by which way it
        // looks, so it can keep its paint as the slice changes shape.
        guest.tints = guest.faces.map((f) => middle(f.map((n) => guest.corners[n])).reduce((sum, x, i) => sum + (x > 0 ? 2 ** i : 0), 0));
        guest.facing += dt * 0.35;
      }
      if (!hands.calm) {
        mill(others, [...all(), me], WIDE, WIDE, dt);
        for (const s of others) s.tilt += s.spin * 0.8 * dt;
      }
      if (here()) for (const s of [...others, me]) if (shoulder(s, guest, WIDE, WIDE) && s === me) hands.feel(guest.name);
      for (const s of others) [s.x, s.y] = [within(s.x, WIDE, s.radius), within(s.y, WIDE, s.radius)];
      stroll(me, hands, WIDE, WIDE, dt, all(), (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < a.radius + b.radius);
    },
    draw(eye, _plan, { bg, fg, rule, painted }) {
      const top = eye.getContext('2d')!;
      const { width, height } = eye;
      const zoom = Math.max(width, height * 1.25) * 0.72;
      const level = height * 0.44; // where the horizon is
      const [c, n] = [Math.cos(me.facing), Math.sin(me.facing)];
      const inView = ([x, y, z]: Vector): Vector => [(x - me.x) * c + (y - me.y) * n, -(x - me.x) * n + (y - me.y) * c, z - EYE];
      const onScreen = ([far, side, up]: Vector): Point => [width / 2 + (zoom * side) / far, level - (zoom * up) / far];

      const day = bg[0] > 128;
      const [lit, dim] = day ? [mix(rule, bg, 0.3), mix(rule, fg, 0.8)] : [mix(bg, fg, 0.72), mix(bg, fg, 0.16)];
      const ground = top.createLinearGradient(0, level, 0, height);
      ground.addColorStop(0, css(bg));
      ground.addColorStop(1, css(mix(bg, rule, day ? 0.55 : 0.75)));
      top.clearRect(0, 0, width, height);
      top.fillStyle = ground;
      top.fillRect(0, level, width, height - level);

      // A faint grid on the ground, to turn and walk by. It ends where the land does.
      top.lineWidth = Math.max(1, width / 900);
      const GRID = WIDE / 11;
      for (let i = 0; i <= 11; i++)
        for (let j = 0; j < 11; j++)
          for (const [from, to] of [[[i, j], [i, j + 1]], [[j, i], [j + 1, i]]]) {
            let [a, b] = [from, to].map(([x, y]) => inView([x * GRID, y * GRID, 0]));
            if (a[0] < NEAR && b[0] < NEAR) continue;
            if (b[0] < NEAR) [a, b] = [b, a];
            if (a[0] < NEAR) a = add(a, add(b, a, -1), (NEAR - a[0]) / (b[0] - a[0]));
            top.strokeStyle = css(mix(rule, fg, 0.3), 0.55 * Math.exp(-Math.hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) / 45));
            top.beginPath();
            top.moveTo(...onScreen(a));
            top.lineTo(...onScreen(b));
            top.stroke();
          }

      const far = (s: Solid) => Math.hypot(s.x - me.x, s.y - me.y);
      const solids = [...all()].filter((s) => s.radius).sort((a, b) => far(b) - far(a));
      const shade = (out: Vector, base: RGB | null) => {
        const light = Math.max(0, Math.min(1, 0.45 + 0.65 * dot(out, sun)));
        return base ? mix(mix(base, [20, 20, 12], 0.5), mix(base, [255, 250, 236], 0.18), light) : mix(dim, lit, light);
      };
      for (const s of solids) {
        const at = inView([s.x, s.y, 0]);
        if (at[0] < 4) continue;
        const [x, y] = onScreen(at);
        const wide = (zoom * s.radius * 0.85) / at[0];
        top.fillStyle = css(day ? fg : [0, 0, 0], (day ? 0.2 : 0.45) * Math.exp(-far(s) / FOG));
        top.beginPath();
        top.ellipse(x, y, wide, (wide * EYE) / at[0], 0, 0, 7);
        top.fill();
      }
      top.lineJoin = 'round';
      top.lineWidth = Math.max(1, width / 700);
      solids.forEach((s) => {
        const clear = Math.exp(-Math.max(0, far(s) - 8) / FOG);
        if (!s.corners.length) {
          const at = inView([s.x, s.y, FLOAT]);
          if (at[0] < s.radius) return;
          const [x, y] = onScreen(at);
          const r = (zoom * s.radius) / Math.sqrt(at[0] ** 2 - s.radius ** 2);
          const round = top.createRadialGradient(x - r * 0.3, y - r * 0.45, r * 0.05, x, y, r * 1.05);
          const base = painted ? palette[1] : null;
          round.addColorStop(0, css(mix(bg, shade(sun, base), clear)));
          round.addColorStop(1, css(mix(bg, shade([0, 0, -1], base), clear)));
          top.fillStyle = round;
          top.strokeStyle = css(mix(bg, fg, clear * 0.8));
          top.beginPath();
          top.arc(x, y, r, 0, 7);
          top.fill();
          top.stroke();
          return;
        }
        const [ca, sa, cb, sb] = [Math.cos(s.facing), Math.sin(s.facing), Math.cos(s.tilt), Math.sin(s.tilt)];
        const spun = s.corners.map(([x, y, z]): Vector => {
          const [v, w] = [y * cb - z * sb, y * sb + z * cb];
          return [s.x + (x * ca - v * sa) * s.radius, s.y + (x * sa + v * ca) * s.radius, FLOAT + w * s.radius];
        });
        const centre = middle(spun);
        s.faces.forEach((face, i) => {
          const p = face.map((n) => spun[n]);
          const mid = middle(p);
          let out = unit(cross(add(p[1], p[0], -1), add(p[2], p[0], -1)));
          if (dot(out, add(mid, centre, -1)) < 0) out = [-out[0], -out[1], -out[2]];
          if (dot(out, add([me.x, me.y, EYE], mid, -1)) <= 0) return; // facing away
          // Anything behind the eye is cut off just in front of it.
          const seen = p.map(inView).flatMap((a, j, list) => {
            const b = list[(j + 1) % list.length];
            const kept = a[0] >= NEAR ? [a] : [];
            if (a[0] >= NEAR !== b[0] >= NEAR) kept.push(add(a, add(b, a, -1), (NEAR - a[0]) / (b[0] - a[0])));
            return kept;
          });
          if (seen.length < 3) return;
          top.beginPath();
          seen.forEach((v) => top.lineTo(...onScreen(v)));
          top.closePath();
          top.fillStyle = css(mix(bg, shade(out, painted ? palette[s.tints[i] % palette.length] : null), clear));
          top.strokeStyle = css(mix(bg, fg, clear * 0.8));
          top.fill();
          top.stroke();
        });
      });
    },
  };
}

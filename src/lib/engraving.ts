// Engravings of solid things. Each is a few curved surfaces, lit from the upper
// left and shaded the way an engraver would: with lines that follow the form and
// thicken into the dark, crossed by others where it is darkest.
type Random = () => number;
type Vector = [number, number, number];
type Surface = {
  at: (u: number, v: number) => Vector; // u and v run from 0 to 1
  fine: [number, number]; // how many steps to cut each into
  lines: [number, number]; // how many engraved lines run along v, and how many cross them
  wash?: 'red' | 'gold' | 'green'; // tinted by hand afterwards
  dark?: (u: number, v: number) => number; // markings, from 0 to 1
};

const TAU = 2 * Math.PI;
const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a: Vector, b: Vector): Vector => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const unit = (a: Vector): Vector => {
  const long = Math.hypot(...a) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
};
const clamp = (x: number, low = 0, high = 1) => Math.max(low, Math.min(high, x));

// Turned on a lathe: how wide it is at each height.
const turned = (from: number, to: number, wide: (v: number, u: number) => number, rest: Partial<Surface> = {}): Surface => ({
  at: (u, v) => {
    const r = wide(v, u);
    return [Math.cos(u * TAU) * r, from + (to - from) * v, Math.sin(u * TAU) * r];
  },
  fine: [64, 40], lines: [30, 40], ...rest,
});
// A tube along a path, as thick as it says.
const tube = (path: (u: number) => Vector, thick: (u: number) => number, rest: Partial<Surface> = {}, upright: Vector = [0, 0, 1]): Surface => ({
  at: (u, v) => {
    const [p, q] = [path(u), path(u + 0.0005)];
    const along = unit(less(q, p));
    const side = unit(cross(along, upright));
    const up = cross(side, along);
    const [c, s, r] = [Math.cos(v * TAU), Math.sin(v * TAU), thick(u)];
    return [p[0] + (side[0] * c + up[0] * s) * r, p[1] + (side[1] * c + up[1] * s) * r, p[2] + (side[2] * c + up[2] * s) * r];
  },
  fine: [160, 18], lines: [110, 10], ...rest,
});
const ball = (r: number, rest: Partial<Surface> = {}): Surface => turned(0, 1, () => 0, {
  at: (u, v) => [Math.cos(u * TAU) * Math.sin(v * Math.PI) * r, -Math.cos(v * Math.PI) * r, Math.sin(u * TAU) * Math.sin(v * Math.PI) * r], ...rest,
});
const disc = (y: number, r: number, wash?: Surface['wash']): Surface => ({ at: (u, v) => [Math.cos(u * TAU) * r * v, y, Math.sin(u * TAU) * r * v], fine: [48, 2], lines: [0, 5], wash });
const slab = (from: number, to: number, r: number, wash?: Surface['wash']) => [turned(from, to, () => r, { fine: [48, 2], lines: [70, 0], wash }), disc(to, r, wash), disc(from, r, wash)];

// What there is to draw, how far it is tipped toward you, and never quite the
// same twice.
const things: ((chance: Random) => { surfaces: Surface[]; tip: number; spin: number; lean?: number })[] = [
  // an hourglass
  (chance) => {
    const waist = 0.035 + chance() * 0.02;
    const glass = (v: number) => waist + 0.36 * Math.abs(Math.sin((v - 0.5) * Math.PI)) ** 0.75 * (1 - Math.max(0, Math.abs(v - 0.5) - 0.42) * 3);
    const fill = 0.25 + chance() * 0.5;
    const posts = [0, 1, 2, 3].map((i) => {
      const a = (i + 0.5) * (TAU / 4);
      return turned(-0.8, 0.8, (v) => 0.035 + 0.02 * Math.sin(v * Math.PI * 7) ** 2, {
        at: (u, v) => {
          const r = 0.036 + 0.018 * Math.sin(v * Math.PI * 6) ** 2;
          return [Math.cos(a) * 0.47 + Math.cos(u * TAU) * r, -0.8 + 1.6 * v, Math.sin(a) * 0.47 + Math.sin(u * TAU) * r];
        },
        fine: [10, 60], lines: [0, 60], wash: 'gold',
      });
    });
    return {
      tip: 0.22, spin: chance() * TAU,
      surfaces: [
        turned(-0.8, 0.8, glass, { lines: [0, 54], dark: (_, v) => ((v < 0.5 ? v < 0.06 + (1 - fill) * 0.3 : v < 0.55 + fill * 0.3) ? 0.45 : -0.25) }),
        ...slab(-0.93, -0.8, 0.6, 'gold'), ...slab(0.8, 0.93, 0.6, 'gold'), ...posts,
      ],
    };
  },
  // a tower that is still going up
  (chance) => {
    const floors = 6 + Math.floor(chance() * 3);
    const lost = chance() * TAU;
    const wide = (v: number, u: number) => {
      const h = v * floors + u; // the ramp winds up a floor with every turn
      return 0.72 * (1 - (Math.floor(h) - u) / (floors + 1.6)) - 0.05 * clamp((h % 1) * 12 - 11);
    };
    return {
      tip: 0.3, spin: chance() * TAU,
      surfaces: [
        turned(-0.85, 0.85, wide, {
          at: (u, v) => {
            const top = 0.85 - 0.16 * (0.5 + 0.5 * Math.sin(u * TAU + lost)) - 0.025 * Math.sin(u * 13 * TAU);
            const r = wide(v, u);
            return [Math.cos(u * TAU) * r, Math.min(top, -0.85 + 1.7 * v), Math.sin(u * TAU) * r];
          },
          fine: [150, 150], lines: [0, floors * 9], wash: 'gold',
          dark: (u, v) => {
            const h = (v * floors + u) % 1;
            const [a, b] = [((u * 26) % 1) - 0.5, (h - 0.42) / 0.3];
            return Math.abs(a) < 0.24 && b > -1 && b < 0.55 + Math.sqrt(Math.max(0, 0.0576 - a * a)) * 2 ? 1 : h > 0.86 ? -0.25 : 0;
          },
        }),
        { ...disc(-0.86, 0.98, 'green'), lines: [0, 16] },
      ],
    };
  },
  // a knot that comes back to itself
  (chance) => {
    const [p, q] = [[2, 3], [3, 2], [2, 5], [3, 4], [3, 5]][Math.floor(chance() * 5)];
    return {
      tip: 0.35 + chance() * 0.5, spin: chance() * TAU,
      surfaces: [tube((u) => {
        const r = 0.6 + 0.26 * Math.cos(q * u * TAU);
        return [r * Math.cos(p * u * TAU), r * Math.sin(p * u * TAU), 0.3 * Math.sin(q * u * TAU)];
      }, () => (q > 3 ? 0.095 : 0.135), { fine: [320, 18], lines: [q > 3 ? 330 : 250, 0], wash: (['red', 'green', 'gold'] as const)[Math.floor(chance() * 3)] })],
    };
  },
  // an ammonite
  (chance) => {
    const turns = 3 + chance() * 0.8;
    const grow = 0.92;
    const ribs = 60 + Math.floor(chance() * 30);
    const size = (u: number) => Math.exp((u - 1) * turns * grow);
    return {
      tip: 0.12 + chance() * 0.25, spin: -0.2 - chance() * 0.5,
      surfaces: [tube((u) => {
        const a = u * turns * TAU;
        return [Math.cos(a) * 0.62 * size(u), Math.sin(a) * 0.62 * size(u), 0];
      }, (u) => 0.275 * size(u) * (1 + 0.03 * Math.sin(u ** 1.15 * ribs * TAU)), { fine: [620, 20], lines: [0, 30], wash: 'gold', dark: (u) => -0.12 + 0.16 * Math.sin(u ** 1.15 * ribs * TAU + 2) })],
    };
  },
  // an armillary sphere
  (chance) => {
    const ring = (r: number, a: number, b: number, wide: number, wash?: Surface['wash']): Surface => ({
      at: (u, v) => {
        const [x, y, z] = [Math.cos(u * TAU) * r, (v - 0.5) * wide, Math.sin(u * TAU) * r];
        const [y2, z2] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
        return [x * Math.cos(b) - y2 * Math.sin(b), x * Math.sin(b) + y2 * Math.cos(b) + 0.16, z2];
      },
      fine: [120, 2], lines: [150, 0], wash,
    });
    const tilt = 0.41;
    return {
      tip: 0.28, spin: chance() * TAU,
      surfaces: [
        { ...ball(0.13, { wash: 'red' }), at: (u, v) => { const [x, y, z] = ball(0.13).at(u, v); return [x, y + 0.16, z]; } },
        ring(0.72, 0, tilt, 0.09, 'gold'), ring(0.7, Math.PI / 2, tilt, 0.07, 'gold'), ring(0.68, Math.PI / 2, tilt + Math.PI / 2, 0.06, 'gold'),
        ring(0.66, tilt + 0.1, tilt, 0.16, 'green'), ring(0.4 + chance() * 0.1, chance() * 3, chance() * 3, 0.05), ring(0.28 + chance() * 0.06, chance() * 3, chance() * 3, 0.04),
        turned(-0.95, -0.54, (v) => 0.05 + 0.26 * (1 - v) ** 5 + 0.03 * Math.sin(v * 9) ** 2, { lines: [0, 22], wash: 'gold' }),
      ],
    };
  },
  // a world with a ring
  (chance) => {
    const pits = Array.from({ length: 16 }, () => ({ at: unit([chance() - 0.5, chance() - 0.5, chance() - 0.5]), r: 0.08 + chance() ** 2 * 0.24 }));
    const world = ball(0.52, { fine: [70, 40], lines: [0, 46], wash: chance() < 0.5 ? 'gold' : 'red' });
    return {
      tip: 0.32 + chance() * 0.2, spin: chance() * TAU, lean: (chance() - 0.5) * 0.9,
      surfaces: [
        { ...world, dark: (u, v) => {
          const p = unit(world.at(u, v));
          return pits.reduce((sum, c) => {
            const d = Math.hypot(...less(p, c.at)) / c.r;
            return sum + (d < 0.8 ? 0.28 : d < 1 ? -0.3 : 0);
          }, 0);
        } },
        { at: (u, v) => [Math.cos(u * TAU) * (0.68 + v * 0.32), 0, Math.sin(u * TAU) * (0.68 + v * 0.32)], fine: [120, 8], lines: [0, 13], dark: (_, v) => (Math.abs(v - 0.62) < 0.05 ? 0.8 : v < 0.3 ? 0.2 : -0.1) },
      ],
    };
  },
  // a sea snail's tall shell
  (chance) => {
    const turns = 6 + chance() * 2;
    const hand = chance() < 0.9 ? 1 : -1; // very few wind the other way
    return {
      tip: 0.08, spin: chance() * TAU, lean: (chance() - 0.5) * 1.1,
      surfaces: [tube((u) => {
        const s = u ** 1.25;
        return [Math.cos(u * turns * TAU) * 0.25 * s, 0.98 - 1.62 * u ** 1.3, hand * Math.sin(u * turns * TAU) * 0.25 * s];
      }, (u) => 0.012 + 0.225 * u ** 1.25, { fine: [420, 26], lines: [0, 26], wash: 'red', dark: (u) => -0.08 + 0.14 * Math.sin(u ** 1.2 * 260) }, [0, 1, 0])],
    };
  },
  // a band with only one side
  (chance) => {
    const twists = [1, 1, 3][Math.floor(chance() * 3)];
    return {
      tip: 0.6 + chance() * 0.4, spin: chance() * TAU,
      surfaces: [{
        at: (u, v) => {
          const [a, w] = [u * TAU, (v - 0.5) * 0.52];
          const r = 0.7 + w * Math.cos((a * twists) / 2);
          return [Math.cos(a) * r, w * Math.sin((a * twists) / 2), Math.sin(a) * r];
        },
        fine: [240, 12], lines: [170, 0], wash: 'green', dark: (_, v) => (Math.abs(v - 0.5) > 0.44 ? 0.35 : 0),
      }],
    };
  },
];

const light = unit([-0.55, 0.62, 0.62]);

// Draws one, in a square this many pixels across.
export const count = things.length;
export function engrave(thing: number, size: number, chance: Random, ink: number[], washes: Record<string, number[]>): HTMLCanvasElement {
  const { surfaces, tip, spin, lean = 0 } = things[thing](chance);
  const [ct, st, cs, ss, cl, sl] = [Math.cos(tip), Math.sin(tip), Math.cos(spin), Math.sin(spin), Math.cos(lean), Math.sin(lean)];
  const seen = ([x, y, z]: Vector): Vector => {
    const [a, c] = [x * cs - z * ss, x * ss + z * cs];
    const [b, d] = [y * ct - c * st, y * st + c * ct];
    return [a * cl - b * sl, a * sl + b * cl, d];
  };
  // As big as fits, whatever it is.
  const shapes = surfaces.map(({ at, fine: [nu, nv] }) => {
    const spots: Vector[] = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) spots.push(seen(at(i / nu, j / nv)));
    return spots;
  });
  const [low, high] = [[9, 9], [-9, -9]];
  for (const spots of shapes)
    for (const p of spots)
      for (const c of [0, 1]) {
        low[c] = Math.min(low[c], p[c]);
        high[c] = Math.max(high[c], p[c]);
      }
  const area = size * size;
  const depth = new Float32Array(area).fill(-9);
  const [tone, one, two] = [new Float32Array(area), new Float32Array(area), new Float32Array(area)];
  const which = new Uint8Array(area);
  const half = size / 2;
  const scale = (size * 0.97) / Math.max(high[0] - low[0], high[1] - low[1]);
  const [mx, my] = [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2];

  surfaces.forEach(({ fine: [nu, nv], lines, dark }, n) => {
    const wide = nv + 1;
    const spots = shapes[n];
    const spot = (i: number, j: number) => spots[i * wide + j];
    // Dark where it faces away from the light, and at each corner so it can run smoothly between.
    const shade = spots.map((_, k) => {
      const [i, j] = [Math.floor(k / wide), k % wide];
      const across = less(spot(Math.min(nu, i + 1), j), spot(Math.max(0, i - 1), j));
      const along = less(spot(i, Math.min(nv, j + 1)), spot(i, Math.max(0, j - 1)));
      let out = unit(cross(across, along));
      if (out[2] < 0) out = [-out[0], -out[1], -out[2]];
      return 0.8 - 0.86 * (out[0] * light[0] + out[1] * light[1] + out[2] * light[2]) + 0.16 * (1 - out[2]);
    });
    const corner = (i: number, j: number) => {
      const [x, y, z] = spot(i, j);
      return [half + (x - mx) * scale, half - (y - my) * scale, z, shade[i * wide + j], i / nu, j / nv];
    };
    const fill = (a: number[], b: number[], c: number[]) => {
      const whole = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(whole) < 1e-6) return;
      const [x0, x1] = [Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))), Math.min(size - 1, Math.floor(Math.max(a[0], b[0], c[0])))];
      const [y0, y1] = [Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))), Math.min(size - 1, Math.floor(Math.max(a[1], b[1], c[1])))];
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const q = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / whole;
          const r = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / whole;
          const p = 1 - q - r;
          if (p < -1e-4 || q < -1e-4 || r < -1e-4) continue;
          const k = y * size + x;
          const z = p * a[2] + q * b[2] + r * c[2];
          if (z <= depth[k]) continue;
          const [u, v] = [p * a[4] + q * b[4] + r * c[4], p * a[5] + q * b[5] + r * c[5]];
          depth[k] = z;
          which[k] = n + 1;
          tone[k] = p * a[3] + q * b[3] + r * c[3] + (dark ? dark(u, v) : 0);
          one[k] = v * lines[1];
          two[k] = u * lines[0];
        }
    };
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const [a, b, c, d] = [corner(i, j), corner(i + 1, j), corner(i, j + 1), corner(i + 1, j + 1)];
        fill(a, b, c);
        fill(b, d, c);
      }
  });

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const top = canvas.getContext('2d')!;
  const picture = top.createImageData(size, size);
  // How much of a line covers this pixel, if lines take up `dark` of the space.
  const cut = (field: Float32Array, k: number, dark: number) => {
    const here = field[k];
    const off = (to: number) => (which[to] === which[k] ? Math.min(Math.abs(field[to] - here), 0.6) : 0);
    const run = Math.hypot(Math.min(off(k + 1) || 9, off(k - 1) || 9) % 9, Math.min(off(k + size) || 9, off(k - size) || 9) % 9);
    if (!run) return -1;
    const near = Math.abs(here - Math.floor(here) - 0.5);
    return clamp((dark / 2 - near) / run + 0.5);
  };
  const edge = Math.max(1, Math.round(size / 330));
  for (let y = edge; y < size - edge; y++)
    for (let x = edge; x < size - edge; x++) {
      const k = y * size + x;
      if (!which[k]) continue;
      const dark = clamp(tone[k], 0, 1.3);
      const { lines, wash } = surfaces[which[k] - 1];
      const first = lines[1] ? one : two;
      let drawn = cut(first, k, clamp(dark * 0.85 - 0.06, 0, 0.94));
      if (drawn < 0) drawn = dark > 0.6 ? 0.8 : 0;
      // The second set slants across the first, where there is little light.
      if (dark > 0.62) {
        const slant = (x + y) / (size / 78);
        const near = Math.abs(slant - Math.floor(slant) - 0.5);
        drawn = Math.max(drawn, clamp(((dark - 0.6) * 0.62 - near) * (size / 78) * 0.7 + 0.5) * clamp((dark - 0.62) * 9));
      }
      // An outline, wherever one thing stops and another is behind it.
      for (const to of [k - edge, k + edge, k - edge * size, k + edge * size]) if (depth[k] - depth[to] > 0.055) drawn = 1;
      const tint = wash ? washes[wash] : null;
      const under = tint ? 0.36 : 0;
      const all = drawn + under * (1 - drawn);
      const i = k * 4;
      for (let c = 0; c < 3; c++) picture.data[i + c] = all ? (ink[c] * drawn + (tint ? tint[c] : 0) * under * (1 - drawn)) / all : 0;
      picture.data[i + 3] = all * 255;
    }
  top.putImageData(picture, 0, 0);
  return canvas;
}

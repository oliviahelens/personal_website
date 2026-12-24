// Starlings, each minding only its seven nearest neighbours. x runs right, y up
// and z away. Lengths are roughly in metres and times in seconds.
export type Rules = { close: number; room: number; agree: number }; // each 0 to 2, and 1 is a murmuration

// How much each rule counts for, as the page has them in its equations.
export const weigh = ({ close, room, agree }: Rules) => ({
  close: close ** 1.5 * 5 - Math.max(0, 1 - close) ** 2 * 3,
  room: 0.7 + 1.7 * room,
  agree: agree * 4.2,
});

const near = 7;
const speed = 13;
const cell = 3;
const [across, tall, deep] = [64, 32, 40]; // cells in the grid, which wraps round

export class Flock {
  p: Float32Array;
  v: Float32Array;
  a: Float32Array; // smoothed acceleration, which is how a bird banks
  beat: Float32Array;
  rules: Rules = { close: 1, room: 1, agree: 1 };
  hawk = { on: false, p: [0, 60, 0], v: [0, 0, 0], to: [0, 0, 0] };
  time = 0;
  private friends: Int32Array;
  private found: Uint8Array;
  private head = new Int32Array(across * tall * deep);
  private next: Int32Array;
  private turn = 0;

  constructor(public count: number, public wide: number, public high: number) {
    this.p = new Float32Array(count * 3);
    this.v = new Float32Array(count * 3);
    this.a = new Float32Array(count * 3);
    this.beat = new Float32Array(count);
    this.friends = new Int32Array(count * near);
    this.found = new Uint8Array(count);
    this.next = new Int32Array(count);
    const size = 1.25 * Math.cbrt(count);
    for (let i = 0; i < count; i++) {
      let [x, y, z] = [1, 1, 1];
      while (x * x + y * y + z * z > 1) [x, y, z] = [0, 0, 0].map(() => Math.random() * 2 - 1);
      this.p.set([x * size * 1.4, y * size * 0.6, z * size], i * 3);
      this.v.set([speed * 0.9 + Math.random(), Math.random() - 0.5, 4 + Math.random()], i * 3);
      this.beat[i] = Math.random() * 7;
    }
    for (let i = 0; i < 4; i++) this.look();
  }

  private at(x: number, y: number, z: number) {
    const wrap = (n: number, m: number) => ((n % m) + m) % m;
    return wrap(x, across) + across * (wrap(y, tall) + tall * wrap(z, deep));
  }

  // A quarter of the birds look about them at a time.
  private look() {
    const { p, head, next, friends, found, count } = this;
    head.fill(-1);
    for (let i = 0; i < count; i++) {
      const c = this.at(Math.floor(p[i * 3] / cell), Math.floor(p[i * 3 + 1] / cell), Math.floor(p[i * 3 + 2] / cell));
      next[i] = head[c];
      head[c] = i;
    }
    const best = new Float64Array(near);
    for (let i = this.turn; i < count; i += 4) {
      const [x, y, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
      const [cx, cy, cz] = [Math.floor(x / cell), Math.floor(y / cell), Math.floor(z / cell)];
      let n = 0;
      // Two cells out only for a bird with too little company in the nearest.
      for (let reach = 1; reach <= 2 && n < near; reach++) {
        n = 0;
        for (let dx = -reach; dx <= reach; dx++)
          for (let dy = -reach; dy <= reach; dy++)
            for (let dz = -reach; dz <= reach; dz++)
              for (let j = head[this.at(cx + dx, cy + dy, cz + dz)]; j >= 0; j = next[j]) {
                if (j === i) continue;
                const d = (p[j * 3] - x) ** 2 + (p[j * 3 + 1] - y) ** 2 + (p[j * 3 + 2] - z) ** 2;
                if (n === near && d >= best[near - 1]) continue;
                let k = n < near ? n++ : near - 1;
                for (; k > 0 && best[k - 1] > d; k--) {
                  best[k] = best[k - 1];
                  friends[i * near + k] = friends[i * near + k - 1];
                }
                best[k] = d;
                friends[i * near + k] = j;
              }
      }
      found[i] = n;
    }
    this.turn = (this.turn + 1) % 4;
  }

  step(dt: number) {
    this.look();
    this.time += dt;
    const { p, v, a, friends, found, rules, hawk, count, wide, high, time: t } = this;
    // The roost they circle wanders about the sky.
    const roost = [wide * 0.42 * Math.sin(t * 0.23) + wide * 0.16 * Math.sin(t * 0.61 + 1), high * 0.3 * Math.sin(t * 0.37 + 2) + high * 0.08, 11 * Math.sin(t * 0.29 + 4)];
    const { close: toward, room: space, agree: along } = weigh(rules);
    // Birds that will not agree dart about; birds that do not care for company
    // wander further from it.
    const dart = 1 + 9 * Math.max(0, 1 - rules.agree) ** 2;
    const range = 13 + 16 * (1 - rules.close) * (rules.close < 1 ? 1 : 0.4);
    const stray = Math.max(0, 1 - rules.close) ** 2;
    if (hawk.on) {
      const d = [0, 1, 2].map((k) => hawk.to[k] - hawk.p[k]);
      for (let k = 0; k < 3; k++) {
        hawk.v[k] += (d[k] * 14 - hawk.v[k] * 5.5) * dt;
        hawk.p[k] += hawk.v[k] * dt;
      }
    } else if (hawk.p[1] < high * 3) {
      hawk.v[1] += 34 * dt;
      hawk.v[0] += Math.sign(hawk.v[0] || 1) * 14 * dt;
      for (let k = 0; k < 3; k++) hawk.p[k] += hawk.v[k] * dt;
    }
    for (let i = 0; i < count; i++) {
      const o = i * 3;
      const n = found[i];
      const [x, y, z, vx, vy, vz] = [p[o], p[o + 1], p[o + 2], v[o], v[o + 1], v[o + 2]];
      let [mx, my, mz, wx, wy, wz, sx, sy, sz] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (let k = 0; k < n; k++) {
        const j = friends[i * near + k] * 3;
        const [dx, dy, dz] = [p[j] - x, p[j + 1] - y, p[j + 2] - z];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4;
        mx += dx; my += dy; mz += dz;
        wx += v[j]; wy += v[j + 1]; wz += v[j + 2];
        if (d < space) {
          const push = (space / d - 1) / space;
          sx -= dx * push; sy -= dy * push; sz -= dz * push;
        }
      }
      const m = n || 1;
      const [c, g, s] = [toward / m, along, 20];
      let ax = mx * c + (n ? wx / m - vx : 0) * g + sx * s;
      let ay = my * c + (n ? wy / m - vy : 0) * g + sy * s;
      let az = mz * c + (n ? wz / m - vz : 0) * g + sz * s;
      // Home, more so the further off; and a flock is flatter than it is wide.
      const [hx, hy, hz] = [roost[0] - x, roost[1] - y, roost[2] - z];
      const home = 0.035 + 0.02 * Math.max(0, Math.hypot(hx, hy, hz) - range);
      ax += hx * home; ay += hy * (home + 0.12 * (1 - stray * 0.7)) * 1.6 - vy * 0.5; az += hz * home * 1.5;
      // The air is not still: it shears them into ribbons.
      ax += 5 * Math.sin(y * 0.17 + t * 0.7) + 3 * Math.sin(z * 0.21 - t * 0.5);
      ay += 3.4 * Math.sin(x * 0.13 - t * 0.8);
      az += 4 * Math.sin(x * 0.11 + t * 0.6);
      const edge = Math.abs(x) - wide * 0.66;
      if (edge > 0) ax -= Math.sign(x) * edge * 3.4;
      if (Math.abs(z) > 15) az -= Math.sign(z) * (Math.abs(z) - 15) * 5;
      if (y < -high * 0.52) ay += (-high * 0.52 - y) * 11;
      if (y > high * 0.66) ay -= (y - high * 0.66) * 5;
      const [ex, ey, ez] = [x - hawk.p[0], y - hawk.p[1], z - hawk.p[2]];
      const e = Math.hypot(ex, ey, ez * 0.6) + 0.01;
      let fright = 0;
      if (e < 13) {
        fright = (1 - e / 13) ** 1.3;
        const f = (130 * fright) / e;
        ax += ex * f; ay += ey * f; az += ez * f * 0.6;
      }
      const rate = Math.sqrt(vx * vx + vy * vy + vz * vz) + 1e-4;
      const pace = ((speed * (1 + fright * 0.7) - rate) * 2.4) / rate;
      ax += vx * pace + (Math.random() - 0.5) * 9 * dart;
      ay += vy * pace + (Math.random() - 0.5) * 6 * dart;
      az += vz * pace + (Math.random() - 0.5) * 9 * dart;
      const size = Math.sqrt(ax * ax + ay * ay + az * az);
      const most = 42 + 90 * fright;
      const hold = size > most ? most / size : 1;
      ax *= hold; ay *= hold; az *= hold;
      a[o] += (ax - a[o]) * 0.14; a[o + 1] += (ay - a[o + 1]) * 0.14; a[o + 2] += (az - a[o + 2]) * 0.14;
      v[o] = vx + ax * dt; v[o + 1] = vy + ay * dt; v[o + 2] = vz + az * dt;
      this.beat[i] += dt * (17 + 9 * fright + (i % 7));
    }
    for (let i = 0; i < count * 3; i++) p[i] += v[i] * dt;
  }
}

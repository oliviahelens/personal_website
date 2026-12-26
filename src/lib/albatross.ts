// Doré's albatross. The bolt is already in the air in the plate, and a click on the
// bird lets it land. After that the bird hangs from the pointer, wherever it goes in
// the gallery, until it is held a moment over the moonlit sea, two plates on, where
// the water-snakes are. Then it drops off, sinks like lead, and is back in its sky.
type Point = [x: number, y: number];

// Everything is measured on a scan this big.
const [W, H] = [960, 1272];
// The bird cut in pieces: where each is in the sheet, and where it was in the plate.
const pieces = {
  left: [0, 0, 275, 206, 231, 196],
  right: [231, 0, 547, 214, 286, 190],
  body: [0, 196, 475, 380, 180, 87],
  head: [180, 196, 473, 390, 43, 71],
  bolt: [223, 196, 390, 498, 80, 110],
} as const;
const SKY = [266, 197, 576, 418] as const; // the empty sky, for behind it
// Its joints, as it flies.
const [NECK, TAIL, BEAK]: Point[] = [[487, 397], [650, 435], [511, 456]];
const wings: { name: 'left' | 'right'; joint: Point; tip: Point; limp: number }[] = [
  { name: 'right', joint: [560, 394], tip: [828, 223], limp: -0.36 },
  { name: 'left', joint: [494, 393], tip: [280, 211], limp: 0.42 },
];
const FLIGHT: Point = [57, -92]; // how far the bolt still has to go

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};
const angle = (a: Point, b: Point) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const flying = angle(NECK, TAIL);
const within = ([x, y]: Point, r: DOMRect) => x > r.left && x < r.right && y > r.top && y < r.bottom;

// Something laid exactly over one of the plates: a second tile in the same place in
// the grid, since the browser loses anything else in the gallery's columns.
function over(plate: HTMLImageElement, what: HTMLElement) {
  const plates = [...plate.parentElement!.querySelectorAll<HTMLImageElement>(':scope > img')];
  const tile = (img: HTMLImageElement) => {
    const n = plates.indexOf(img);
    const [row, column] = [Math.floor(n / 2) + 1, (n % 2) + 1];
    return `${row} / ${column} / ${row + 1} / ${column + 1}`;
  };
  for (const img of plates) img.style.gridArea = tile(img);
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'relative', alignSelf: 'start', overflow: 'hidden', pointerEvents: 'none',
    aspectRatio: `${plate.naturalWidth} / ${plate.naturalHeight}`, gridArea: tile(plate),
  });
  layer.append(what);
  plate.parentElement!.append(layer);
  return layer;
}

export function albatross(plate: HTMLImageElement, sea: HTMLImageElement) {
  let sheet: Promise<HTMLImageElement[]> | null = null;
  const fetchIt = () => (sheet ??= Promise.all(['/albatross.webp', '/empty-sky.webp'].map(async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  })));
  const onBird = (e: MouseEvent) => {
    const r = plate.getBoundingClientRect();
    const [x, y] = [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    return (x > 270 && x < 840 && y > 195 && y < 470) || (x > 380 && x < 480 && y >= 470 && y < 610);
  };
  let about = false; // from the shot until the sea has closed over it
  plate.addEventListener('pointermove', (e) => {
    const on = !about && onBird(e);
    plate.style.cursor = on ? 'crosshair' : '';
    if (on) fetchIt().catch(() => (sheet = null));
  });
  plate.addEventListener('click', (e) => {
    if (about || !e.detail || e.button || e.metaKey || e.ctrlKey || e.shiftKey || !onBird(e)) return;
    e.preventDefault();
    about = true;
    plate.style.cursor = '';
    const touch = matchMedia('(hover: none)').matches;
    fetchIt().then(([bird, sky]) => shoot(bird, sky, [e.clientX, e.clientY], touch), () => { sheet = null; about = false; });
  });

  function shoot(bird: HTMLImageElement, sky: HTMLImageElement, at: Point, touch: boolean) {
    const patch = sky.cloneNode() as HTMLImageElement;
    patch.alt = '';
    Object.assign(patch.style, {
      position: 'absolute', left: `${(SKY[0] / W) * 100}%`, top: `${(SKY[1] / H) * 100}%`, width: `${(SKY[2] / W) * 100}%`,
      background: 'none', boxShadow: 'none', transition: 'opacity 3s',
    });
    const cover = over(plate, patch);

    // The bird is drawn over the whole window, so that it can go anywhere in it.
    const k = Math.min(2, devicePixelRatio || 1);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '60' });
    document.body.append(canvas);
    const pen = canvas.getContext('2d')!;
    const water = document.createElement('canvas');
    Object.assign(water.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
    const shallows = over(sea, water);
    const wet = water.getContext('2d')!;
    let [w, h] = [0, 0];
    const size = () => {
      [w, h] = [innerWidth, innerHeight];
      [canvas.width, canvas.height] = [w * k, h * k];
      const r = sea.getBoundingClientRect();
      [water.width, water.height] = [r.width * k, r.height * k];
      wake();
    };

    // Where it hangs from: the pointer, or the top of a screen that has none.
    let pivot: Point = touch ? [w, 0] : at;
    const HANG = touch ? 62 : 46;
    const GRAVITY = 2300;
    const big = 0.27; // of the scan, once it is off the plate
    let t = 0;
    let scale = 0;
    let neck: Point = [0, 0];
    let tail: Point = [0, 0];
    let neckWas = neck;
    let tailWas = tail;
    let loose = false;
    let slack = 0;
    let turn = flying;
    const bends = wings.map(({ joint, tip }) => ({ a: angle(joint, tip) - flying + (joint[0] < 500 ? 2 * Math.PI : 0), v: 0 }));
    const head = { a: angle(NECK, BEAK) - flying, v: 0 };
    const feathers: { x: number; y: number; vx: number; vy: number; turn: number; age: number }[] = [];
    let sinking: { t: number; from: Point; scale: number; to: Point } | null = null; // `to` in parts of the sea
    let rings = -1;

    const step = (dt: number) => {
      const r = plate.getBoundingClientRect();
      const small = r.width / W;
      t += dt;
      if (!loose) {
        scale = small;
        neck = neckWas = [r.left + NECK[0] * small, r.top + NECK[1] * small];
        tail = tailWas = [r.left + TAIL[0] * small, r.top + TAIL[1] * small];
        if (t < 0.2) return;
        loose = true;
        const kick = 170 * dt;
        neckWas = [neck[0] - kick * 0.5, neck[1] + kick];
        slack = Math.max(120, Math.hypot(neck[0] - pivot[0], neck[1] - pivot[1]) + 70);
        for (let i = 0; i < 8; i++) {
          feathers.push({ x: neck[0] + 6, y: neck[1] + 4, vx: Math.sin(i * 2.4) * 70 + 20, vy: -40 - (i % 3) * 45, turn: i * 1.7, age: -i * 0.03 });
        }
      }
      const since = t - 0.2;
      const drag = Math.exp(-(sinking || since < 0.5 ? 1.5 : 4.5) * dt); // it is heavy, and soon stops swinging
      const move = (p: Point, was: Point): Point => [p[0] + (p[0] - was[0]) * drag, p[1] + (p[1] - was[1]) * drag + GRAVITY * dt * dt];
      let next: Point;
      if (sinking) {
        const s = sea.getBoundingClientRect();
        const f = (sinking.t += dt) / 0.8;
        const [x, y] = [s.left + sinking.to[0] * s.width, s.top + sinking.to[1] * s.height];
        scale = mix(sinking.scale, (s.width / W) * 0.85, ease(f));
        next = [mix(sinking.from[0], x, ease(f)), f < 1 ? mix(sinking.from[1], y, f * f) - 90 * f * (1 - f) : y + (sinking.t - 0.8) * 260];
        if (f > 0.85 && rings < 0) rings = 0;
      } else {
        scale = mix(small, big, ease(since / 0.8));
        next = move(neck, neckWas);
        const rope = mix(slack, HANG, ease((since - 0.15) / 1));
        const [dx, dy] = [next[0] - pivot[0], next[1] - pivot[1]];
        const far = Math.hypot(dx, dy);
        if (far > rope) next = [pivot[0] + (dx / far) * rope, pivot[1] + (dy / far) * rope];
      }
      const end = move(tail, tailWas);
      [neckWas, tailWas] = [neck, tail];
      neck = next;
      const long = Math.hypot(TAIL[0] - NECK[0], TAIL[1] - NECK[1]) * scale;
      const far = Math.hypot(end[0] - neck[0], end[1] - neck[1]) || 1;
      tail = [neck[0] + ((end[0] - neck[0]) / far) * long, neck[1] + ((end[1] - neck[1]) / far) * long];

      // The wings and the head go after the body, and the air opens the wings.
      let turned = angle(neck, tail) - turn;
      turned -= Math.round(turned / (2 * Math.PI)) * 2 * Math.PI;
      turn += turned;
      const air = Math.max(-0.4, Math.min(1.5, (neck[1] - neckWas[1]) / dt / 520));
      bends.forEach((b, i) => {
        const side = Math.sign(wings[i].limp);
        b.a -= turned * 0.55;
        b.v += ((wings[i].limp + side * air - b.a) * 70 - b.v * 7) * dt;
        b.a += b.v * dt;
      });
      head.a -= turned * 0.4;
      head.v += ((0.95 - head.a) * 90 - head.v * 6) * dt;
      head.a += head.v * dt;
      for (const f of feathers) {
        f.age += dt;
        if (f.age < 0) continue;
        f.vx *= Math.exp(-2.2 * dt);
        f.vy = mix(f.vy, 46, 1 - Math.exp(-3 * dt));
        f.x += (f.vx + Math.sin(f.age * 5 + f.turn) * 26) * dt;
        f.y += f.vy * dt;
      }
    };

    const put = (name: keyof typeof pieces, joint: Point, where: Point, by: number) => {
      const [sx, sy, x, y, pw, ph] = pieces[name];
      pen.save();
      pen.translate(...where);
      pen.rotate(by);
      pen.scale(scale, scale);
      pen.drawImage(bird, sx, sy, pw, ph, x - joint[0], y - joint[1], pw, ph);
      pen.restore();
    };
    // A place on the body, wherever the body is now.
    const on = ([x, y]: Point): Point => {
      const [c, s] = [Math.cos(turn - flying) * scale, Math.sin(turn - flying) * scale];
      return [neck[0] + (x - NECK[0]) * c - (y - NECK[1]) * s, neck[1] + (x - NECK[0]) * s + (y - NECK[1]) * c];
    };
    const paint = () => {
      pen.setTransform(k, 0, 0, k, 0, 0);
      pen.clearRect(0, 0, w, h);
      pen.save();
      if (sinking) {
        const s = sea.getBoundingClientRect();
        pen.beginPath();
        pen.rect(0, -h, w, h + mix(neck[1] + 220, s.top + sinking.to[1] * s.height, ease((sinking.t - 0.3) / 0.3)));
        pen.clip();
      }
      const tied = loose && !sinking ? ease((t - 0.35) / 0.3) : 0;
      if (tied) {
        // Pale with an inked edge, to show on any picture.
        const rope = Math.hypot(neck[0] - pivot[0], neck[1] - pivot[1]);
        const sag = Math.max(0, HANG - rope) * 0.6;
        pen.globalAlpha = tied;
        for (const [colour, width] of [['rgb(45 47 36 / 0.85)', 2.3], ['#d8cda4', 1]] as const) {
          pen.strokeStyle = colour;
          pen.lineWidth = width;
          pen.beginPath();
          pen.moveTo(...pivot);
          pen.quadraticCurveTo((pivot[0] + neck[0]) / 2 + sag, (pivot[1] + neck[1]) / 2 + sag, ...neck);
          pen.stroke();
        }
        pen.globalAlpha = 1;
      }
      const by = turn - flying;
      const wing = (i: number) => {
        const { name, joint, tip } = wings[i];
        put(name, joint, on(joint), turn + bends[i].a - angle(joint, tip));
      };
      wing(0);
      const shot = Math.min(1, t / 0.2);
      put('bolt', NECK, on([NECK[0] + FLIGHT[0] * shot, NECK[1] + FLIGHT[1] * shot]), by);
      put('body', NECK, neck, by);
      wing(1);
      put('head', NECK, neck, turn + head.a - angle(NECK, BEAK));
      if (tied) {
        pen.globalAlpha = tied;
        for (const [colour, width] of [['rgb(45 47 36 / 0.85)', 2.2], ['#d8cda4', 1]] as const) {
          pen.strokeStyle = colour;
          pen.lineWidth = width;
          pen.beginPath();
          pen.ellipse(neck[0], neck[1] + 1, 4.2, 1.5, turn - Math.PI / 2 + 0.25, 0, 7);
          pen.stroke();
        }
      }
      pen.restore();
      for (const f of feathers) {
        if (f.age < 0 || f.age > 2.4) continue;
        pen.save();
        pen.globalAlpha = 1 - ease((f.age - 1.2) / 1.2);
        pen.translate(f.x, f.y);
        pen.rotate(Math.sin(f.age * 5 + f.turn) * 0.9 + f.turn);
        pen.beginPath();
        pen.moveTo(-4, 0);
        pen.quadraticCurveTo(0, -2.6, 4.5, -0.6);
        pen.quadraticCurveTo(0, 1.6, -4, 0);
        pen.fillStyle = '#efe7c6';
        pen.strokeStyle = '#4a4a3a';
        pen.lineWidth = 0.6;
        pen.fill();
        pen.stroke();
        pen.restore();
      }
    };

    // Beyond the shadow of the ship they move in tracks of shining white.
    const snakes = [[0.45, 0.68, 0.045, 0.8], [0.35, 0.78, -0.04, 1.05], [0.6, 0.885, 0.05, 1.35]];
    const swim = () => {
      const [sw, sh] = [water.width, water.height];
      wet.clearRect(0, 0, sw, sh);
      wet.lineCap = 'round';
      const seen = ease((t - 1) / 1.5) * (rings < 0 ? 1 : 1 - ease((rings - 1) / 1.5));
      wet.strokeStyle = '#fffbe2';
      for (const [from, y, pace, near] of snakes) {
        const x = ((((from + pace * t) % 1.5) + 1.5) % 1.5) - 0.1;
        const way = Math.sign(pace);
        const long = 0.3 * near;
        const spot = (u: number) => {
          const swell = Math.sin(t * 0.9 + u * 3) * 0.004;
          return [(x - way * u * long) * sw, (y + swell) * sh, Math.sin(u * 23 - t * 4)];
        };
        for (let i = 0; i < 90; i++) {
          const [u, v] = [i / 90, (i + 1.4) / 90];
          const [ax, ay, a] = spot(u);
          const [bx, by, b] = spot(v);
          const thin = Math.sin(Math.PI * Math.min(1, 0.12 + u)) ** 0.6;
          // Its back comes up in loops, and the water shines where it goes under.
          const up = (wave: number) => Math.max(0, wave) * 0.0085 * near * sh * thin;
          wet.globalAlpha = seen * (a > 0 ? 0.85 : 0.4) * (1 - u * 0.5);
          wet.lineWidth = sw * (a > 0 ? 0.0055 : 0.003) * near * thin;
          wet.beginPath();
          wet.moveTo(ax, ay - up(a));
          wet.lineTo(bx, by - up(b));
          wet.stroke();
        }
      }
      if (rings >= 0 && sinking) {
        for (let i = 0; i < 4; i++) {
          const age = rings - i * 0.28;
          if (age <= 0 || age > 2) continue;
          wet.globalAlpha = 0.8 * (1 - age / 2) ** 1.5;
          wet.strokeStyle = '#fffbe2';
          wet.lineWidth = sw * 0.0045;
          wet.setLineDash([sw * 0.06, sw * 0.01]);
          wet.beginPath();
          wet.ellipse(sinking.to[0] * sw, sinking.to[1] * sh, sw * (0.02 + 0.17 * age), sw * (0.004 + 0.036 * age), 0, 0, 7);
          wet.stroke();
          wet.setLineDash([]);
        }
      }
      wet.globalAlpha = 1;
    };

    let running = false;
    let last = 0;
    let quiet = 0;
    const frame = (now: number) => {
      running = false;
      if (!canvas.isConnected) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const n = Math.max(1, Math.round(dt * 240));
      if (dt) for (let i = 0; i < n; i++) step(dt / n);
      if (rings >= 0) rings += dt;
      const s = sea.getBoundingClientRect();
      const showing = s.bottom > 0 && s.top < h && s.right > 0 && s.left < w;
      paint();
      if (showing) swim();
      if (rings > 2.9) return done();
      // Nothing is drawn while it hangs still and the sea is out of sight.
      const speed = dt ? (Math.hypot(tail[0] - tailWas[0], tail[1] - tailWas[1]) + Math.hypot(neck[0] - neckWas[0], neck[1] - neckWas[1])) / (dt / n) : 9;
      quiet = speed < 4 && t > 4 ? quiet + dt : 0;
      if (showing || sinking || quiet < 0.6) go();
    };
    const go = () => {
      if (!running) requestAnimationFrame(frame);
      running = true;
    };
    function wake() {
      quiet = 0;
      if (!running) last = performance.now();
      go();
    }

    // Held over the sea for a moment, or put there with a finger, and it is let go.
    let holding = 0;
    const letGo = () => {
      clearTimeout(holding);
      holding = 0;
      if (sinking) return;
      if (t < 1.6) return hold(); // it is not tied yet
      const s = sea.getBoundingClientRect();
      const x = touch ? 0.45 : Math.max(0.2, Math.min(0.8, (neck[0] - s.left) / s.width));
      sinking = { t: 0, from: neck, scale, to: [x, Math.max(0.72, Math.min(0.88, (neck[1] - s.top) / s.height + 0.12))] };
      wake();
    };
    const hold = () => {
      if (!touch && within(pivot, sea.getBoundingClientRect())) holding ||= window.setTimeout(letGo, 1300);
      else {
        clearTimeout(holding);
        holding = 0;
      }
    };
    const follow = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      touch = false;
      pivot = [e.clientX, e.clientY];
      hold();
      wake();
    };
    let scrolled = scrollY;
    const scroll = () => {
      // On a screen it swings a little as the page goes by.
      if (touch && loose) tailWas = [tailWas[0] - Math.max(-1, Math.min(1, (scrollY - scrolled) * 0.03)), tailWas[1]];
      scrolled = scrollY;
      hold();
      wake();
    };
    const press = (e: MouseEvent) => {
      if (!e.detail || e.button || !within([e.clientX, e.clientY], sea.getBoundingClientRect())) return;
      e.preventDefault();
      letGo();
    };
    const resized = () => {
      size();
      if (touch) pivot = [w - 64, 0];
    };
    function done() {
      canvas.remove();
      shallows.remove();
      patch.style.opacity = '0';
      setTimeout(() => {
        cover.remove();
        about = false;
      }, 3200);
      removeEventListener('pointermove', follow);
      removeEventListener('scroll', scroll);
      removeEventListener('resize', resized);
      sea.removeEventListener('click', press);
    }
    addEventListener('pointermove', follow, { passive: true });
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('resize', resized);
    sea.addEventListener('click', press);
    resized();
  }
}

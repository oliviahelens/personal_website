// One of the lizards in Escher's Reptiles, out for a walk. It gets up off the
// drawing, climbs out of the frame, crosses the picture next door, stops there for a
// snort as the one on the dodecahedron does, and goes home to lie flat again.
type Point = [x: number, y: number];

// The way round, in widths and heights of the print, for a neighbour on the left.
const way: Point[] = [
  [0.72, 0.44], [0.6, 0.47], [0.46, 0.51], [0.32, 0.55], [0.16, 0.6], [-0.02, 0.63], [-0.2, 0.61], [-0.37, 0.54], [-0.5, 0.43],
  [-0.53, 0.3], [-0.44, 0.19], [-0.28, 0.15], [-0.1, 0.18], [0.07, 0.25], [0.22, 0.33], [0.36, 0.4], [0.5, 0.45], [0.64, 0.47], [0.76, 0.46],
];

// A smooth line through the points, measured, so that it can be walked at a pace.
function trail(points: Point[]) {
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
  return { long: far[far.length - 1], at };
}

// Half its width, from the nose to the tip of the tail.
const girth: Point[] = [[0, 0.016], [0.03, 0.026], [0.09, 0.044], [0.13, 0.043], [0.18, 0.034], [0.26, 0.05], [0.36, 0.06], [0.46, 0.05], [0.53, 0.036], [0.66, 0.022], [0.85, 0.01], [1, 0.002]];
const thick = (u: number) => {
  const i = Math.max(1, girth.findIndex(([v]) => v >= u));
  const [[a, p], [b, q]] = [girth[i - 1], girth[i]];
  const t = (u - a) / (b - a);
  return p + (q - p) * t * t * (3 - 2 * t);
};
const legs = [[0.22, 1, 0], [0.22, -1, 0.5], [0.48, 1, 0.5], [0.48, -1, 0]] as const; // where, which side, and when in the stride

function draw(pen: CanvasRenderingContext2D, at: ReturnType<typeof trail>['at'], s: number, long: number) {
  const stride = long * 0.26;
  const beat = s / stride;
  // The body follows the trail, swinging from side to side.
  const spine = (u: number) => {
    const p = at(s - u * long);
    const sway = Math.sin(2 * Math.PI * (beat - u * 1.05)) * long * (0.012 + 0.04 * u * u);
    return { x: p.x - p.dy * sway, y: p.y + p.dx * sway, dx: p.dx, dy: p.dy };
  };
  const edge = (u: number, side: number, k = 1): Point => {
    const p = spine(u);
    return [p.x - p.dy * side * thick(u) * long * k, p.y + p.dx * side * thick(u) * long * k];
  };
  const [dark, mid, light] = ['#33291f', '#8d7a62', '#dcc7a0'];

  for (const [u, side, when] of legs) {
    // A foot stays where it is put until the body has gone by, then swings on.
    const phase = (((beat + when) % 1) + 1) % 1;
    const put = (from: number): Point => {
      const p = at(from - u * long + stride * 0.42);
      return [p.x - p.dy * side * long * 0.135, p.y + p.dx * side * long * 0.135];
    };
    const [was, next] = [put(s - phase * stride), put(s + (1 - phase) * stride)];
    const t = phase < 0.62 ? 0 : (phase - 0.62) / 0.38;
    const go = t * t * (3 - 2 * t);
    const foot: Point = [was[0] + (next[0] - was[0]) * go, was[1] + (next[1] - was[1]) * go];
    const hip = edge(u, side, 0.5);
    const p = spine(u);
    const back = u < 0.3 ? -1 : 1; // elbows point back, knees forward
    const knee: Point = [
      (hip[0] + foot[0]) / 2 + p.dx * back * long * 0.035 - p.dy * side * long * 0.022,
      (hip[1] + foot[1]) / 2 + p.dy * back * long * 0.035 + p.dx * side * long * 0.022,
    ];
    const limb = (colour: string, more: number) => {
      pen.strokeStyle = colour;
      for (const [a, b, w] of [[hip, knee, 0.044], [knee, foot, 0.03]] as const) {
        pen.lineWidth = long * w + more;
        pen.beginPath();
        pen.moveTo(...a);
        pen.lineTo(...b);
        pen.stroke();
      }
      const lead = Math.atan2(p.dy, p.dx) + side * 0.5;
      pen.lineWidth = long * 0.011 + more * 0.7;
      for (const spread of [-0.75, -0.25, 0.25, 0.75]) {
        pen.beginPath();
        pen.moveTo(...foot);
        pen.lineTo(foot[0] + Math.cos(lead + spread) * long * 0.045, foot[1] + Math.sin(lead + spread) * long * 0.045);
        pen.stroke();
      }
    };
    limb(dark, long * 0.012);
    limb(mid, 0);
  }

  const outline = new Path2D();
  const steps = 44;
  for (let i = 0; i <= steps; i++) outline.lineTo(...edge(i / steps, 1));
  for (let i = steps; i >= 0; i--) outline.lineTo(...edge(i / steps, -1));
  outline.closePath();
  pen.fillStyle = mid;
  pen.strokeStyle = dark;
  pen.lineWidth = long * 0.012;
  pen.stroke(outline);
  pen.fill(outline);
  // Rows of plates down its back, lit from one side.
  for (let u = 0.17; u < 0.93; u += 0.03) {
    pen.lineWidth = long * 0.007;
    pen.strokeStyle = dark;
    pen.beginPath();
    pen.moveTo(...edge(u, 1, 0.86));
    pen.quadraticCurveTo(...edge(u + 0.014, 0, 0), ...edge(u, -1, 0.86));
    pen.stroke();
    if (u > 0.8) continue;
    pen.fillStyle = light;
    for (const k of [-0.55, 0, 0.55]) {
      const [x, y] = edge(u + 0.016, 1, k);
      pen.beginPath();
      pen.arc(x, y, thick(u) * long * 0.17, 0, 7);
      pen.fill();
    }
  }
  for (const side of [1, -1]) {
    pen.fillStyle = light;
    pen.beginPath();
    pen.arc(...edge(0.085, side, 0.62), long * 0.0125, 0, 7);
    pen.fill();
    pen.fillStyle = dark;
    pen.beginPath();
    pen.arc(...edge(0.083, side, 0.66), long * 0.007, 0, 7);
    pen.fill();
    pen.beginPath();
    pen.arc(...edge(0.012, side, 0.45), long * 0.004, 0, 7);
    pen.fill();
  }
  const [nose, neck] = [spine(0), spine(0.05)];
  return { x: nose.x, y: nose.y, way: Math.atan2(nose.y - neck.y, nose.x - neck.x) };
}

// Two jets of steam from the nose.
function snort(pen: CanvasRenderingContext2D, nose: { x: number; y: number; way: number }, t: number, long: number) {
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
  let canvas: HTMLCanvasElement | null = null;
  let seen = false;
  let waiting = 0;
  const wait = (least: number, most: number) => {
    clearTimeout(waiting);
    waiting = window.setTimeout(walk, (least + Math.random() * (most - least)) * 1000);
  };
  const home = () => {
    canvas?.remove();
    canvas = null;
  };
  function walk() {
    if (canvas || !seen || document.hidden || !print.complete) return;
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
    const mine = (canvas = document.createElement('canvas'));
    mine.setAttribute('aria-hidden', 'true');
    [mine.width, mine.height] = [Math.round(w * k), Math.round(h * k)];
    Object.assign(mine.style, {
      position: 'absolute', zIndex: '3', pointerEvents: 'none', width: `${w}px`, height: `${h}px`,
      left: `${frame.left - from.left - (right ? 0 : out) + (slides ? row.scrollLeft : 0)}px`, top: `${frame.top - from.top}px`,
    });
    host.append(mine);

    const pen = mine.getContext('2d')!;
    pen.lineCap = pen.lineJoin = 'round';
    const { long: end, at } = trail(way.map(([x, y]) => [right ? (1 - x) * frame.width : out + x * frame.width, y * frame.height]));
    const long = frame.width * 0.26;
    const pace = frame.width * 0.15; // a second
    const [start, stop] = [long, end - 1];
    const pause = start + (stop - start) * 0.5;
    let s = start;
    let rest = 0;
    let last = performance.now();
    const step = (now: number) => {
      if (canvas !== mine) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (s < pause || rest > 2.4) s += pace * dt;
      else rest += dt;
      pen.setTransform(k, 0, 0, k, 0, 0);
      pen.clearRect(0, 0, w, h);
      if (s >= stop) {
        home();
        if (seen) wait(50, 110);
        return;
      }
      // It comes up off the paper, and sinks into it again.
      const solid = Math.min(1, (s - start) / (long * 0.7), (stop - s) / (long * 0.7));
      mine.style.opacity = String(solid);
      mine.style.filter = `drop-shadow(0 ${2 * solid}px ${2 * solid}px rgb(20 12 0 / 0.55))`;
      const nose = draw(pen, at, s, long);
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

// The watches in The Persistence of Memory, telling the time where you are. Each has
// its own melted dial, but Dalí painted enough of the numerals to say where every
// hour falls. The hands he painted are lifted off, and others laid on in their place.
import { mix } from './lizard';
import { load, overlay, shape } from './overlay';

type Point = readonly [x: number, y: number];

const SCAN = [1024, 680] as const;
const watches: { pin: Point; hours: (Point | null)[]; hour: number; minute: number; bend: Point; ink: string; shade?: { by: Point; colour: string } }[] = [
  {
    // Over the edge of the table, all of it showing. From twelve round to eleven.
    pin: [254.5, 414],
    hours: [[145, 389], [176, 375], [219, 371], [267, 385], [277, 437], [283, 499], [270, 567], [251, 515], [247, 483], [239, 440], [203, 437], [160, 424]],
    hour: 0.5, minute: 0.87, bend: [0, 0], ink: '#1c1310', shade: { by: [-4, 5], colour: 'rgb(52 66 74 / 0.4)' },
  },
  {
    // Over the branch: only three to ten, the rest hangs down behind.
    pin: [361, 94],
    hours: [null, null, null, [385, 105], [388, 144], [380, 186], [371, 234], [347, 209], [342, 172], [340, 122], [343, 103], null],
    hour: 0.5, minute: 0.78, bend: [3, -7], ink: 'rgb(62 66 65 / 0.85)',
  },
  {
    // Over the sleeper: only nine to three.
    pin: [541.5, 388],
    hours: [[584, 431], [556, 427], [539, 408], [518, 393], null, null, null, null, null, [564, 379], [577, 389], [591, 405]],
    hour: 0.56, minute: 0.92, bend: [4, -10], ink: '#221c19', shade: { by: [-2.4, 2], colour: 'rgb(232 240 238 / 0.32)' },
  },
];

// Where on a dial a hand points, at so many hours past twelve.
function mark(hours: (Point | null)[], at: number): Point | null {
  const i = Math.floor(at);
  const t = at - i;
  const near = (n: number) => hours[(n + 12) % 12];
  const [b, c] = [near(i), near(i + 1)];
  if (!b || (t && !c)) return null;
  if (!t || !c) return b;
  const [a, d] = [near(i - 1) ?? b, near(i + 2) ?? c];
  return [0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)) as unknown as Point;
}

// A thin hand with a spade near the end, bent as the dial is.
function hand(pin: Point, to: Point, long: number, bend: Point, spade: readonly [number, number], broad: number) {
  const [dx, dy] = [(to[0] - pin[0]) * long, (to[1] - pin[1]) * long];
  const size = Math.hypot(dx, dy);
  const down = Math.max(0, dy / size) * Math.min(1, size / 55);
  const mid: Point = [pin[0] + dx / 2 + bend[0] * down * 2, pin[1] + dy / 2 + bend[1] * down * 2];
  const end: Point = [pin[0] + dx, pin[1] + dy];
  const thin = 0.95;
  const width: Point[] = [[0, thin], [spade[0], thin * 0.9], [spade[1], broad * Math.min(1, 0.45 + size / 120)], [mix(spade[1], 1, 0.55), 0.8], [1, 0.25]];
  const sides: string[][] = [[], []];
  for (const [u, half] of width.flatMap(([u, half], i) => (i ? [[mix(width[i - 1][0], u, 0.5), mix(width[i - 1][1], half, 0.5)], [u, half]] : [[u, half]]))) {
    const at = [0, 1].map((n) => (1 - u) ** 2 * pin[n] + 2 * u * (1 - u) * mid[n] + u * u * end[n]);
    const along = [0, 1].map((n) => 2 * (1 - u) * (mid[n] - pin[n]) + 2 * u * (end[n] - mid[n]));
    const whole = Math.hypot(along[0], along[1]) || 1;
    [1, -1].forEach((side, k) => sides[k].push(`${(at[0] - (along[1] / whole) * half * side).toFixed(2)} ${(at[1] + (along[0] / whole) * half * side).toFixed(2)}`));
  }
  return `M${[...sides[0], ...sides[1].reverse()].join('L')}Z`;
}

export function keepTime(picture: HTMLImageElement) {
  const set = async () => {
    const [dials, pins] = ['/dials.webp', '/dial-pins.webp'];
    await Promise.all([load(dials), load(pins), picture.decode()]);
    const hands = watches.map(({ ink, shade }) =>
      [0, 1].map(() => ({
        shadow: shade && shape('path', { fill: shade.colour, transform: `translate(${shade.by.join(' ')})` }),
        hand: shape('path', { fill: ink }),
      })));
    const tick = () => {
      const now = new Date();
      const minutes = now.getMinutes() + now.getSeconds() / 60;
      const times = [(now.getHours() % 12) + minutes / 60, minutes / 5];
      watches.forEach((watch, w) => times.forEach((time, n) => {
        const to = mark(watch.hours, time);
        // Where the dial is close, the hour hand reaches further, or it would not show.
        const far = to ? Math.hypot(to[0] - watch.pin[0], to[1] - watch.pin[1]) : 1;
        const long = n ? watch.minute : Math.max(watch.hour, Math.min(0.72, 22 / far));
        const d = to ? hand(watch.pin, to, long, watch.bend, n ? [0.7, 0.84] : [0.5, 0.66], n ? 2.9 : 3.5) : '';
        hands[w][n].hand.setAttribute('d', d);
        hands[w][n].shadow?.setAttribute('d', d);
      }));
    };
    tick();
    overlay(picture, SCAN,
      shape('image', { href: dials, x: 147, y: 93, width: 433, height: 398 }),
      ...hands.flat().flatMap((h) => h.shadow ?? []),
      ...hands.flat().map((h) => h.hand),
      shape('image', { href: pins, x: 182, y: 373, width: 365, height: 49 }));
    setInterval(tick, 5000);
    document.addEventListener('visibilitychange', tick);
  };
  // Set before anyone is near enough to see it done.
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    set().catch(() => {}); // then they stay as he painted them
  }, { rootMargin: '1200px' });
  near.observe(picture);
}

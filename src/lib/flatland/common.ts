// What the lands of Flatland share: colours, fog, and beings who mill about
// and make way for a visitor.

export type Point = [number, number];
export type RGB = [number, number, number];
export type Look = { bg: RGB; fg: RGB; rule: RGB; accent: RGB; poppy: RGB; painted: boolean };

// What the person at the keys is asking for. A goal is a place on the plan, as
// fractions of its width and height; steering is how far to the side of the view
// they are pressing, from -0.5 to 0.5.
export type Hands = { goal: Point | null; steer: number | null; keys: Set<string>; calm: boolean; feel: (who: string) => void };

export interface Land {
  step(dt: number, hands: Hands): void;
  draw(eye: HTMLCanvasElement, plan: HTMLCanvasElement, look: Look): void;
  visit(): void;
}

export const palette: RGB[] = [[92, 148, 132], [200, 67, 62], [217, 164, 65], [138, 90, 120], [91, 134, 166], [207, 127, 82]];
export const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t) as RGB;
export const css = (c: RGB, alpha = 1) => `rgb(${c.map(Math.round).join(' ')} / ${alpha})`;
export const within = (v: number, top: number, by: number) => Math.max(by, Math.min(top - by, v));
export const random = (from: number, to: number) => from + Math.random() * (to - from);

export type Body = { name: string; radius: number; x: number; y: number; facing: number; dx: number; dy: number; spin: number };

export function body(name: string, radius: number, x: number, y: number): Body {
  const way = random(0, 2 * Math.PI);
  return { name, radius, x, y, facing: way, dx: Math.cos(way) * 2, dy: Math.sin(way) * 2, spin: random(0.12, 0.27) * (Math.random() < 0.5 ? -1 : 1) };
}

// Everyone drifts, and turns back at the edges and from each other.
export function mill(bodies: Body[], others: Body[], wide: number, deep: number, dt: number) {
  for (const s of bodies) {
    s.x += s.dx * dt;
    s.y += s.dy * dt;
    s.facing += s.spin * dt;
    if (s.x < s.radius || s.x > wide - s.radius) s.dx = Math.abs(s.dx) * (s.x < s.radius ? 1 : -1);
    if (s.y < s.radius || s.y > deep - s.radius) s.dy = Math.abs(s.dy) * (s.y < s.radius ? 1 : -1);
    for (const o of others) {
      const [x, y] = [s.x - o.x, s.y - o.y];
      const gap = Math.hypot(x, y);
      if (o === s || !gap || gap > s.radius + o.radius + 0.4) continue;
      [s.dx, s.dy] = [(x / gap) * 2, (y / gap) * 2];
    }
  }
}

// A visitor grows faster than anyone walks, so it shoulders them aside, around
// it if they are against the edge of the land. True if it touched this one.
export function shoulder(s: Body, visitor: Body, wide: number, deep: number) {
  let touched = false;
  for (let i = 0; i < 6; i++) {
    const [x, y] = [s.x - visitor.x, s.y - visitor.y];
    const push = visitor.radius + s.radius + 0.3 - Math.hypot(x, y);
    if (push <= 0) break;
    const way = Math.atan2(y, x) + (i ? 0.15 : 0);
    s.x = within(s.x + Math.cos(way) * push, wide, s.radius);
    s.y = within(s.y + Math.sin(way) * push, deep, s.radius);
    touched = true;
  }
  return touched;
}

// Turn and walk as asked, and stop short of anyone in the way.
export function stroll(me: Body, hands: Hands, wide: number, deep: number, dt: number, bodies: Body[], touching: (a: Body, b: Body) => boolean) {
  let [turn, walk] = [0, 0];
  if (hands.goal) {
    const [x, y] = [hands.goal[0] * wide - me.x, hands.goal[1] * deep - me.y];
    const off = Math.atan2(y, x) - me.facing;
    if (Math.hypot(x, y) > 1) {
      turn = Math.max(-1, Math.min(1, Math.atan2(Math.sin(off), Math.cos(off)) * 4));
      walk = Math.max(0, 1 - Math.abs(turn));
    }
  } else if (hands.steer !== null) [turn, walk] = [hands.steer * 1.4, 1];
  if (hands.keys.has('ArrowLeft')) turn -= 0.6;
  if (hands.keys.has('ArrowRight')) turn += 0.6;
  if (hands.keys.has('ArrowUp')) walk += 1;
  if (hands.keys.has('ArrowDown')) walk -= 1;

  const before = { x: me.x, y: me.y };
  me.facing += turn * 2.6 * dt;
  me.x = within(me.x + Math.cos(me.facing) * walk * 17 * dt, wide, me.radius);
  me.y = within(me.y + Math.sin(me.facing) * walk * 17 * dt, deep, me.radius);
  for (const s of bodies)
    if (touching(me, s)) {
      hands.feel(s.name);
      // Nobody walks through anybody, but anyone may back away.
      const closer = Math.hypot(me.x - s.x, me.y - s.y) < Math.hypot(before.x - s.x, before.y - s.y);
      if (closer) [me.x, me.y] = [before.x, before.y];
    }
}

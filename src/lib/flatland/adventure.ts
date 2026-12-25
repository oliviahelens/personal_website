import type { Land } from './common';

// Through the wall of Flatland is another country with a square for a hero:
// Adventure, on the Atari. Its maker, Warren Robinett, was not to be credited, so he
// hid a room with his name in it that only a dot, carried to the wall, would open.
// This is a small one in its manner, with the same name at the end.
const [WIDE, DEEP, BLOCK] = [160, 104, 8];
const ME = 4; // across
const PACE = 58; // a second
const CHASE = 25;

type Name = 'field' | 'cellar' | 'maze' | 'castle' | 'keep';
type Room = { colour: string; walls: string[] } & Partial<Record<'left' | 'right' | 'up' | 'down', Name>>;
const [full, wide, door] = ['#'.repeat(20), `#${'.'.repeat(18)}#`, '########....########'];
const rooms: Record<Name, Room> = {
  field: {
    colour: '#4d8a2b', right: 'maze', up: 'castle', down: 'cellar', // and left, home
    walls: [door, wide, wide, '#..##..........##..#', '#..##..........##..#', ...Array(3).fill('.'.repeat(20)), '#..##..........##..#', '#..##..........##..#', wide, wide, door],
  },
  cellar: {
    colour: '#a2458c', up: 'field',
    walls: [door, wide, wide, '#..####......####..#', ...Array(5).fill('#..#............#..#'), '#..##############..#', wide, wide, full],
  },
  maze: {
    colour: '#3d55c4', left: 'field',
    walls: [full, wide, wide, '#..######..######..#', '#..#............#..#', ...Array(3).fill('...#............#..#'), '#..#............#..#', '#..######..######..#', wide, wide, full],
  },
  castle: {
    colour: '#b98a00', down: 'field',
    walls: [full, wide, '#..#.#.#....#.#.#..#', '#..#####....#####..#', '#..#####.##.#####..#', '#..##############..#', '#..##############..#', '#..######GG######..#', '#..######GG######..#', wide, wide, wide, door],
  },
  keep: { colour: '#7a4fb5', down: 'castle', walls: [full, ...Array(11).fill(wide), door] },
};
const gate = { x: 72, y: 56, w: 16, h: 16 };

const pixels = (s: string) => s.trim().split(/\s+/);
const sword = pixels('.......x.. .......x.. xxxxxxxxxx .......x.. .......x..');
const key = pixels('.xx...... x..xxxxxx x..x..x.x .xx......');
const chalice = pixels('xxxxxxxx xxxxxxxx .xxxxxx. ..xxxx.. ...xx... ...xx... ..xxxx.. .xxxxxx.');
const trunk = '......xxx..x .....xxxx.xx ...xxxxxxxxx ..xxxxxxxxx. .xxx....xxx. .xxx....xxx. .xxx....xxx. .xxx....xxx. .xxxxxxxxxx. ..xxxxxxxx.. ...xx..xx... ...xx..xx... ..xxx.xxx...';
const dragonShut = pixels(`....xxxx.... ..xxxxxxx... .xxxx.xxx... xxxxxxxxx... xxxxxxxxx... .....xxxx... ......xxx... ${trunk}`);
const dragonOpen = pixels(`x...xxxx.... xx.xxxxxx... .xxxx.xxx... ..xxxxxxx... ...xxxxxx... ..xxxxxxx... .xx...xxx... ${trunk}`);
const dragonDown = [...dragonShut[0]].map((_, x) => dragonShut.map((row) => row[x]).join('')); // on its side

// Five rows of five to a letter, each row a digit in base 32.
const letters: Record<string, string> = {
  A: 'ehvhh', B: 'uhuhu', C: 'fgggf', D: 'uhhhu', E: 'vgugv', F: 'vgugg', G: 'fgjhf', H: 'hhvhh', I: 'e444e', L: 'ggggv', M: 'hrlhh',
  N: 'hpljh', O: 'ehhhe', R: 'uhuih', S: 'fge1u', T: 'v4444', V: 'hhha4', W: 'hhlrh', Y: 'ha444',
};

type Box = { x: number; y: number; w: number; h: number };
type Thing = Box & { name: string; art: string[]; colour: string; room: Name };
const meets = (a: Box, b: Box, by = 0) => a.x < b.x + b.w + by && b.x < a.x + a.w + by && a.y < b.y + b.h + by && b.y < a.y + a.h + by;

// `leave` is told whether the point came back out too.
export function adventure(bliss: string, leave: (held: boolean) => void): Land & { enter(): void } {
  const thing = (name: string, art: string[], colour: string, room: Name, x: number, y: number): Thing => ({ name, art, colour, room, x, y, w: art[0].length, h: art.length });
  const set = () => ({
    me: { x: 2, y: 50, w: ME, h: ME, room: 'field' as Name },
    dot: thing(bliss, pixels('xx xx'), '#8b8b8b', 'field', 0, 0),
    sword: thing('Sword', sword, '#d8b400', 'cellar', 75, 58),
    key: thing('Key', key, '#b98a00', 'maze', 76, 50),
    chalice: thing('Chalice', chalice, '#d8b400', 'keep', 76, 66),
    dragon: { x: 98, y: 42, w: 12, h: 20, down: false, bite: 0 },
    open: false,
  });
  let world = set();
  let held: Thing | null = null;
  let off = [0, 0]; // where it is, from me
  let dropped: Thing | null = null; // not to be picked straight up again
  let eaten = 0;
  let glow = 0;
  let clock = 0;
  let calm = false;

  const solid = (x: number, y: number) => {
    const at = rooms[world.me.room].walls[Math.floor(y / BLOCK)]?.[Math.floor(x / BLOCK)];
    return at === '#' || (at === 'G' && !world.open);
  };
  const walk = (dx: number, dy: number) => {
    const { me } = world;
    const [x, y] = [me.x + dx, me.y + dy];
    const e = ME - 0.01;
    if (![[x, y], [x + e, y], [x, y + e], [x + e, y + e]].some(([a, b]) => solid(a, b))) [me.x, me.y] = [x, y];
  };
  const take = (t: Thing) => {
    if (held) dropped = held;
    held = t;
    off = [Math.round(t.x - world.me.x), Math.round(t.y - world.me.y)];
  };
  const out = (won: boolean) => {
    const king = !won && held === world.dot;
    held = dropped = null;
    if (won) world = set();
    leave(king);
  };

  const screen = document.createElement('canvas');
  [screen.width, screen.height] = [WIDE, DEEP];
  const pen = screen.getContext('2d')!;
  const art = (rows: string[], x: number, y: number, colour: string, flip = false) => {
    pen.fillStyle = colour;
    rows.forEach((row, j) => [...row].forEach((c, i) => c === 'x' && pen.fillRect(Math.round(x) + (flip ? row.length - 1 - i : i), Math.round(y) + j, 1, 1)));
  };
  const write = (words: string, y: number, colour: string) => {
    pen.fillStyle = colour;
    const left = Math.round((WIDE - words.length * 6 + 1) / 2);
    [...words].forEach((c, n) =>
      [...(letters[c] ?? '')].forEach((row, j) => {
        for (let i = 0; i < 5; i++) if ((parseInt(row, 32) >> (4 - i)) & 1) pen.fillRect(left + n * 6 + i, y + j, 1, 1);
      }),
    );
  };
  // Through the colours, but gently: the original flashed.
  const shimmer = (from: number) => (calm ? '#5b2f99' : `hsl(${(from + clock * 70) % 360} 65% 36%)`);

  return {
    visit() {},
    enter() {
      Object.assign(world.me, { room: 'field', x: 3, y: 50 });
      Object.assign(world.dot, { x: 0, y: 51 });
      held = null;
      take(world.dot);
      dropped = null;
      eaten = glow = 0;
    },
    step(dt, hands) {
      const { me, dragon } = world;
      clock += dt;
      calm = hands.calm;
      if (glow) {
        if ((glow -= dt) <= 0) {
          glow = 0;
          out(true);
        }
        return;
      }
      if (eaten) {
        if ((eaten -= dt) > 0) return;
        eaten = 0;
        dropped = held;
        held = null;
        Object.assign(me, { room: 'field', x: 78, y: 50 });
      }

      const go = (back: string, on: string) => (Number(hands.keys.has(on)) - Number(hands.keys.has(back))) * PACE * dt;
      walk(go('ArrowLeft', 'ArrowRight'), 0);
      walk(0, go('ArrowUp', 'ArrowDown'));

      // Out at one edge and in at the next room's. Left of the field is home.
      const { left, right, up, down } = rooms[me.room];
      if (me.x < 0) {
        if (!left) return me.room === 'field' ? out(false) : undefined;
        Object.assign(me, { room: left, x: WIDE - ME - 1 });
      } else if (me.x > WIDE - ME && right) Object.assign(me, { room: right, x: 1 });
      else if (me.y < 0 && up) Object.assign(me, { room: up, y: DEEP - ME - 1 });
      else if (me.y > DEEP - ME && down) {
        if (me.room === 'keep') Object.assign(me, { x: 78, y: gate.y + gate.h + 2 });
        else me.y = 1;
        me.room = down;
      }
      if (held) Object.assign(held, { room: me.room, x: me.x + off[0], y: me.y + off[1] });

      if (me.room === 'castle') {
        if (held === world.key && (meets(held, gate, 1) || meets(me, gate, 1))) world.open = true;
        else if (!world.open && meets(me, gate, 1)) hands.feel('Gate, locked');
        if (world.open && me.y < gate.y + 5 && meets(me, gate)) Object.assign(me, { room: 'keep', x: 78, y: DEEP - ME - 1 });
      }

      if (dropped && (dropped.room !== me.room || !meets(me, dropped, 1))) dropped = null;
      for (const t of [world.sword, world.key, world.chalice, world.dot]) {
        if (t === held || t === dropped || t.room !== me.room || !meets(me, t)) continue;
        hands.feel(t.name);
        if (t === world.chalice) glow = 5;
        else take(t);
        break;
      }

      // The dragon keeps to its maze, and walks through the walls of it. It has to
      // gape before it can swallow, which is the time to be gone.
      if (dragon.down) return;
      if (me.room !== 'maze') return void Object.assign(dragon, { x: 98, y: 42, bite: 0 });
      if (world.sword.room === 'maze' && meets(world.sword, dragon)) dragon.down = true;
      else if (dragon.bite) {
        if ((dragon.bite -= dt) > 0) return;
        dragon.bite = 0;
        if (meets(me, dragon)) eaten = 3;
      } else {
        const toward = (from: number, to: number) => from + Math.max(-CHASE * dt, Math.min(CHASE * dt, to - from));
        dragon.x = toward(dragon.x, me.x - 4);
        dragon.y = toward(dragon.y, me.y - 5);
        if (!meets(me, dragon, -1)) return;
        dragon.bite = 0.7;
        hands.feel('Dragon, an Irregular');
      }
    },
    draw(eye) {
      const { me, dragon } = world;
      const room = rooms[me.room];
      const colour = glow ? shimmer(0) : room.colour;
      pen.fillStyle = '#b9b9b9';
      pen.fillRect(0, 0, WIDE, DEEP);
      pen.fillStyle = colour;
      room.walls.forEach((row, j) => [...row].forEach((c, i) => c === '#' && pen.fillRect(i * BLOCK, j * BLOCK, BLOCK, BLOCK)));
      if (me.room === 'castle') {
        pen.fillStyle = '#17150d';
        if (world.open) pen.fillRect(gate.x, gate.y, gate.w, gate.h);
        else {
          for (let x = 1; x < gate.w; x += 3) pen.fillRect(gate.x + x, gate.y, 1, gate.h);
          for (let y = 2; y < gate.h; y += 5) pen.fillRect(gate.x, gate.y + y, gate.w, 1);
        }
      }
      if (me.room === 'keep') {
        write(glow ? 'AND HIDDEN AGAIN BY' : 'CREATED BY', 30, shimmer(180));
        write(glow ? 'OLIVIA SCHARFMAN' : 'WARREN ROBINETT', 41, shimmer(180));
      }
      for (const t of [world.dot, world.key, world.sword, world.chalice]) if (t.room === me.room) art(t.art, t.x, t.y, t.colour);
      if (me.room === 'maze') {
        if (dragon.down) art(dragonDown, dragon.x - 4, dragon.y + 8, '#2f7d3a');
        else art(dragon.bite || eaten ? dragonOpen : dragonShut, dragon.x, dragon.y, '#2f7d3a', me.x > dragon.x + 6 && !eaten);
      }
      pen.fillStyle = colour;
      if (eaten) pen.fillRect(Math.round(dragon.x) + 4, Math.round(dragon.y) + 11, ME, ME);
      else pen.fillRect(Math.round(me.x), Math.round(me.y), ME, ME);

      const glass = eye.getContext('2d')!;
      glass.setTransform(1, 0, 0, 1, 0, 0);
      glass.imageSmoothingEnabled = false;
      glass.drawImage(screen, 0, 0, eye.width, eye.height);
    },
  };
}

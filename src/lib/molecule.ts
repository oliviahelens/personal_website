import type { Atom, Bond, Peptide, Point } from './peptide';

// One bond, as lines in the picture's own units, where a bond is 1 long.
function line(bond: Bond, atoms: Atom[]) {
  const [p, q] = [atoms[bond.a], atoms[bond.b]];
  const [dx, dy] = [q.at[0] - p.at[0], q.at[1] - p.at[1]];
  const long = Math.hypot(dx, dy);
  const [ux, uy] = [dx / long, dy / long];
  // Leave room for the letters of anything that is not a carbon.
  const [from, to] = [p, q].map((a) => (a.el === 'C' ? 0 : a.el === 'Se' ? 0.4 : 0.3));
  const spot = (along: number, aside: number): Point => [p.at[0] + ux * along - uy * aside, -(p.at[1] + uy * along + ux * aside)];
  const show = (...points: Point[]) => points.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join('L');
  const mark = (a: Point, b: Point) => `<path d="M${show(a, b)}"/>`;
  const [start, end] = [from, long - to];
  if (bond.toward === 'front') return `<path class="wedge" d="M${show(spot(start, 0), spot(end, 0.12), spot(end, -0.12))}Z"/>`;
  if (bond.toward === 'back')
    return [0.12, 0.29, 0.46, 0.63, 0.8, 0.97].map((t) => mark(spot(start + (end - start) * t, 0.13 * t), spot(start + (end - start) * t, -0.13 * t))).join('');
  if (bond.order === 1) return mark(spot(start, 0), spot(end, 0));
  if (bond.ring) {
    const side = Math.sign(ux * (bond.ring[1] - p.at[1]) - uy * (bond.ring[0] - p.at[0]));
    return mark(spot(start, 0), spot(end, 0)) + mark(spot(Math.max(start, 0.14), side * 0.17), spot(Math.min(end, long - 0.14), side * 0.17));
  }
  return mark(spot(start, 0.085), spot(end, 0.085)) + mark(spot(start, -0.085), spot(end, -0.085));
}

// Everything but carbon is named, with its hydrogens on whichever side is free.
function label(atom: Atom, around: Point[]) {
  if (atom.el === 'C') return '';
  const [x, y] = atom.at;
  const free = around.reduce(([a, b], [u, v]) => [a - (u - x), b - (v - y)], [0, 0]);
  const text = (at: Point, body: string, anchor = 'middle') => `<text x="${at[0].toFixed(3)}" y="${(0.19 - at[1]).toFixed(3)}" text-anchor="${anchor}">${body}</text>`;
  const wide = atom.el === 'Se' ? 0.34 : 0.19;
  const few = atom.h > 1 ? `<tspan class="few" dy="0.12">${atom.h}</tspan>` : '';
  let out = text([x, y], atom.el);
  if (!atom.h) return out;
  if (around.length > 1 && Math.abs(free[1]) > Math.abs(free[0])) out += text([x, y + Math.sign(free[1]) * 0.46], `H${few}`);
  else if (free[0] < -0.1) out += text([x - wide, y], `H${few}`, 'end');
  else out += text([x + wide, y], `H${few}`, 'start');
  return out;
}

// One letter's share of the drawing: its stretch of the backbone, or its side chain.
export function part({ atoms, bonds }: Peptide, of: number, side: boolean) {
  const own = (n: number) => atoms[n].of === of && atoms[n].side === side;
  return (
    bonds
      .map((b) => {
        const chain = atoms[b.a].side ? b.a : atoms[b.b].side ? b.b : -1;
        return (chain < 0 ? !side && own(b.a) : side && atoms[chain].of === of) ? line(b, atoms) : '';
      })
      .join('') +
    atoms
      .map((a, n) => (own(n) ? label(a, bonds.flatMap((b) => (b.a === n ? [atoms[b.b].at] : b.b === n ? [atoms[b.a].at] : []))) : ''))
      .join('')
  );
}

// The smallest view that holds these atoms, with a little room round it.
export function frame(atoms: Atom[], room = 1) {
  const [xs, ys] = [0, 1].map((k) => atoms.map((a) => a.at[k]));
  const [left, top] = [Math.min(...xs) - room, -Math.max(...ys) - room];
  return [left, top, Math.max(...xs) + room - left, -Math.min(...ys) + room - top];
}

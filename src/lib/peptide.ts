// Draws a word as the peptide its letters spell: one amino acid a letter, in the
// one-letter code, joined from the amino end on the left to the acid end on the
// right. All are the left-handed kind that life uses, drawn uncharged.

export type Point = [number, number];
export type Atom = { el: string; h: number; at: Point; of: number; side: boolean };
export type Bond = { a: number; b: number; order: 1 | 2; ring?: Point; toward?: 'front' | 'back' }; // front and back are as seen from a
export type Peptide = { atoms: Atom[]; bonds: Bond[]; letters: string[]; name: string; formula: [string, number][]; mass: number };

// A side chain hangs from the backbone's carbon, atom -1, and is written as if it
// grew straight up. Each atom is its element, what it hangs from, the angle of
// the bond in degrees, and 2 if that bond is double. `close` ties up rings, and
// `hand` says which bonds come forward or go back at its other handed carbons.
type Part = [el: string, from: number, angle: number, order?: 2];
type Acid = {
  name: string;
  yl: string;
  parts: Part[];
  close?: [a: number, b: number, order?: 2][];
  hand?: [a: number, b: number, toward: 'front' | 'back'][];
};

const benzene: Part[] = [['C', -1, 90], ['C', 0, 60], ['C', 1, 120, 2], ['C', 2, 60], ['C', 3, 0, 2], ['C', 4, -60], ['C', 5, -120, 2]];
const lysine: Part[] = [['C', -1, 90], ['C', 0, 30], ['C', 1, 90], ['C', 2, 30], ['N', 3, 90]];

// Pyrrolysine and selenocysteine are the rare 22nd and 21st. No amino acid has
// B, J, X or Z to itself.
export const acids: Record<string, Acid> = {
  A: { name: 'alanine', yl: 'alanyl', parts: [['C', -1, 90]] },
  C: { name: 'cysteine', yl: 'cysteinyl', parts: [['C', -1, 90], ['S', 0, 30]] },
  D: { name: 'aspartic acid', yl: 'aspartyl', parts: [['C', -1, 90], ['C', 0, 60], ['O', 1, 120, 2], ['O', 1, 0]] },
  E: { name: 'glutamic acid', yl: 'glutamyl', parts: [['C', -1, 90], ['C', 0, 30], ['C', 1, 90], ['O', 2, 150, 2], ['O', 2, 30]] },
  F: { name: 'phenylalanine', yl: 'phenylalanyl', parts: benzene, close: [[6, 1]] },
  G: { name: 'glycine', yl: 'glycyl', parts: [] },
  H: { name: 'histidine', yl: 'histidyl', parts: [['C', -1, 90], ['C', 0, 60], ['N', 1, 114], ['C', 2, 42, 2], ['N', 3, -30], ['C', 4, -102]], close: [[5, 1, 2]] },
  I: { name: 'isoleucine', yl: 'isoleucyl', parts: [['C', -1, 90], ['C', 0, 30], ['C', 0, 120], ['C', 1, 90]], hand: [[0, 2, 'front']] },
  K: { name: 'lysine', yl: 'lysyl', parts: lysine },
  L: { name: 'leucine', yl: 'leucyl', parts: [['C', -1, 90], ['C', 0, 60], ['C', 1, 120], ['C', 1, 0]] },
  M: { name: 'methionine', yl: 'methionyl', parts: [['C', -1, 90], ['C', 0, 30], ['S', 1, 90], ['C', 2, 30]] },
  N: { name: 'asparagine', yl: 'asparaginyl', parts: [['C', -1, 90], ['C', 0, 60], ['O', 1, 120, 2], ['N', 1, 0]] },
  O: {
    name: 'pyrrolysine', yl: 'pyrrolysyl',
    parts: [...lysine, ['C', 4, 30], ['O', 5, -30, 2], ['C', 5, 90], ['N', 7, 36], ['C', 8, 108, 2], ['C', 9, 180], ['C', 10, 252], ['C', 11, 198]],
    close: [[11, 7]],
    hand: [[7, 5, 'front'], [11, 12, 'back']],
  },
  P: { name: 'proline', yl: 'prolyl', parts: [['C', -1, 72], ['C', 0, 144], ['C', 1, 216]] },
  Q: { name: 'glutamine', yl: 'glutaminyl', parts: [['C', -1, 90], ['C', 0, 30], ['C', 1, 90], ['O', 2, 150, 2], ['N', 2, 30]] },
  R: { name: 'arginine', yl: 'arginyl', parts: [['C', -1, 90], ['C', 0, 30], ['C', 1, 90], ['N', 2, 30], ['C', 3, 90], ['N', 4, 150, 2], ['N', 4, 30]] },
  S: { name: 'serine', yl: 'seryl', parts: [['C', -1, 90], ['O', 0, 30]] },
  T: { name: 'threonine', yl: 'threonyl', parts: [['C', -1, 90], ['O', 0, 30], ['C', 0, 120]], hand: [[0, 1, 'front']] },
  U: { name: 'selenocysteine', yl: 'selenocysteinyl', parts: [['C', -1, 90], ['Se', 0, 30]] },
  V: { name: 'valine', yl: 'valyl', parts: [['C', -1, 90], ['C', 0, 30], ['C', 0, 120]] },
  W: {
    name: 'tryptophan', yl: 'tryptophyl',
    parts: [['C', -1, 90], ['C', 0, 60], ['C', 1, 6, 2], ['N', 2, 78], ['C', 3, 150], ['C', 4, 222, 2], ['C', 4, 102], ['C', 6, 162, 2], ['C', 7, 222], ['C', 8, 282, 2]],
    close: [[5, 1], [9, 5]],
  },
  Y: { name: 'tyrosine', yl: 'tyrosyl', parts: [...benzene, ['O', 4, 60]], close: [[6, 1]] },
};

const weights: Record<string, number> = { C: 12.011, H: 1.008, N: 14.007, O: 15.999, S: 32.06, Se: 78.971 };
const valence: Record<string, number> = { C: 4, N: 3, O: 2, S: 2, Se: 2 };
const step = ([x, y]: Point, degrees: number): Point => [x + Math.cos((degrees * Math.PI) / 180), y + Math.sin((degrees * Math.PI) / 180)];
const apart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// Capitals, without their accents.
export const plain = (word: string) => [...word.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()];

export function peptide(word: string): Peptide {
  const letters = plain(word).filter((l) => l in acids);
  const atoms: Atom[] = [];
  const bonds: Bond[] = [];
  const add = (el: string, at: Point, of: number, side = false) => atoms.push({ el, h: 0, at, of, side }) - 1;

  // The backbone first, zigzagging to the right, so its side chains point up and
  // down by turns. A proline's ring holds both its nitrogen and its carbon, so
  // those two sit level.
  let at: Point = [0, 0];
  let high = false; // is the last atom placed at the top of the zigzag?
  let last = -1;
  const go = (el: string, of: number, level = false) => {
    if (last >= 0) {
      at = step(at, level ? 0 : high ? -30 : 30);
      if (!level) high = !high;
    }
    const n = add(el, at, of);
    if (last >= 0) bonds.push({ a: last, b: n, order: 1 });
    return (last = n);
  };
  const roots = letters.map((letter, i) => {
    const n = go('N', i);
    if (letter === 'P' && !i) high = true;
    const alpha = go('C', i, letter === 'P');
    const up = high ? 1 : -1;
    const carbon = go('C', i);
    const oxygen = add('O', step(at, high ? 90 : -90), i);
    bonds.push({ a: carbon, b: oxygen, order: 2 });
    return { n, alpha, up };
  });
  if (last >= 0) go('O', letters.length - 1);

  // Then each side chain, leaning whichever way keeps it clear of the rest.
  // Prolines' rings go first, since they cannot lean.
  const order = letters.map((_, i) => i).sort((a, b) => Number(letters[b] === 'P') - Number(letters[a] === 'P') || a - b);
  order.forEach((i) => {
    const letter = letters[i];
    const { parts, close = [], hand = [] } = acids[letter];
    const { n, alpha, up } = roots[i];
    let best = { room: -Infinity, spots: [] as Point[], flip: 1 };
    for (const flip of letter === 'P' ? [1] : [1, -1])
      for (const tilt of letter === 'P' ? [0] : [0, 12, -12, 24, -24, 36, -36]) {
        const spots: Point[] = [];
        for (const [, from, angle] of parts) {
          const way = flip * (angle - 90) + tilt + 90;
          spots.push(step(from < 0 ? atoms[alpha].at : spots[from], up * way));
        }
        const near = Math.min(9, ...spots.slice(letter === 'P' ? 9 : 1).flatMap((s) => atoms.map((o) => apart(s, o.at))));
        const room = Math.min(near, 1.5) - Math.abs(tilt) / 400 - (flip < 0 ? 0.02 : 0);
        if (room > best.room) best = { room, spots, flip };
      }
    const first = atoms.length;
    const real = (k: number) => (k < 0 ? alpha : first + k);
    parts.forEach(([el], k) => add(el, best.spots[k], i, true));
    parts.forEach(([, from, , order = 1], k) => bonds.push({ a: real(from), b: first + k, order, toward: from < 0 ? (up > 0 ? 'front' : 'back') : undefined }));
    if (letter === 'P') bonds.push({ a: first + 2, b: n, order: 1 });
    for (const [a, b, order = 1] of close) bonds.push({ a: real(a), b: real(b), order });
    for (const [a, b, toward] of hand) {
      const bond = bonds.find((e) => (e.a === real(a) && e.b === real(b)) || (e.b === real(a) && e.a === real(b)))!;
      [bond.a, bond.b] = [real(a), real(b)];
      bond.toward = (up * best.flip > 0) === (toward === 'front') ? 'front' : 'back';
    }
    // The second line of a ring's double bond goes on the inside.
    const ringed = letter === 'W' ? [[1, 2, 3, 4, 5], [4, 5, 6, 7, 8, 9]] : letter === 'H' ? [[1, 2, 3, 4, 5]] : 'FY'.includes(letter) ? [[1, 2, 3, 4, 5, 6]] : letter === 'O' ? [[7, 8, 9, 10, 11]] : [];
    for (const ring of ringed) {
      const inside = ring.reduce(([x, y], k) => [x + best.spots[k][0] / ring.length, y + best.spots[k][1] / ring.length], [0, 0]) as Point;
      for (const b of bonds) if (b.order === 2 && ring.includes(b.a - first) && ring.includes(b.b - first)) b.ring = inside;
    }
  });

  // Hydrogens fill whatever is left over.
  atoms.forEach((a, n) => (a.h = valence[a.el] - bonds.reduce((sum, b) => sum + (b.a === n || b.b === n ? b.order : 0), 0)));
  const count: Record<string, number> = {};
  for (const a of atoms) {
    count[a.el] = (count[a.el] ?? 0) + 1;
    count.H = (count.H ?? 0) + a.h;
  }
  const formula = ['C', 'H', 'N', 'O', 'S', 'Se'].filter((el) => count[el]).map((el) => [el, count[el]] as [string, number]);
  return {
    atoms, bonds, letters, formula,
    mass: formula.reduce((sum, [el, n]) => sum + weights[el] * n, 0),
    name: letters.map((l, i) => (i < letters.length - 1 ? acids[l].yl : acids[l].name)).join('-'),
  };
}

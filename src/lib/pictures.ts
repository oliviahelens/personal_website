// Plates out of old books, fetched a few at a time as the pages turn. A page
// keeps the picture it was first given, and none comes round again until the
// rest that have arrived have had their turn.
export type Kind = 'plates' | 'plants' | 'creatures';
const waiting: [Kind, string][] = [];
const ready: Record<Kind, HTMLCanvasElement[]> = { plates: [], plants: [], creatures: [] };
const given = new Map<string, HTMLCanvasElement[]>();
const raw: [Kind, HTMLImageElement][] = []; // fetched, with the white still on
let busy = 0;
let came = () => {};

// They come on white. This takes the white away and leaves the ink, so that they
// lie on the book's own paper.
function lift(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [image.naturalWidth, image.naturalHeight];
  const pen = canvas.getContext('2d', { willReadFrequently: true })!;
  pen.drawImage(image, 0, 0);
  const picture = pen.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = picture;
  for (let i = 0; i < data.length; i += 4) {
    const ink = 255 - Math.min(data[i], data[i + 1], data[i + 2]);
    const clear = 255 - ink;
    for (let k = i; k < i + 3; k++) data[k] = ink ? ((data[k] - clear) * 255) / ink : 0;
    data[i + 3] = ink < 6 ? 0 : ink;
  }
  pen.putImageData(picture, 0, 0);
  return canvas;
}

// The slow part, one picture at a time, for whenever there is a moment to spare.
export function clean() {
  const next = raw.shift();
  if (next) ready[next[0]].unshift(lift(next[1]));
  return !!next;
}
export const arrived = () => ready.plates.length + ready.plants.length + ready.creatures.length;

export function gather(list: Record<Kind, string[]>, first: number, then: () => void) {
  came = then;
  for (const kind of ['plates', 'plants', 'creatures'] as const) for (const src of list[kind]) waiting.push([kind, src]);
  waiting.sort(() => Math.random() - 0.5);
  // Flowers first, since most of the first pages will want one.
  for (let i = 0, want = 7; i < waiting.length && want; i++)
    if (waiting[i][0] === 'plants') {
      waiting.push(...waiting.splice(i--, 1));
      want--;
    }
  more(first);
}

export function more(count = 1) {
  for (; count > 0 && waiting.length && busy < 12; count--) {
    const [kind, src] = waiting.pop()!;
    const image = new Image();
    image.src = src;
    busy++;
    image
      .decode()
      .then(() => raw.push([kind, image]))
      .catch(() => {})
      .finally(() => {
        busy--;
        came();
      });
  }
}

// Some of each kind asked for, always the same ones for the same name. None that
// was on one of the last few pages is given, unless it must be.
let turn = 0;
const last = new Map<HTMLCanvasElement, number>();
const rested = (image?: HTMLCanvasElement) => !!image && turn - (last.get(image) ?? -99) > 5;
export function sprigs(name: string, wants: Kind[], must = false) {
  if (!given.has(name)) {
    turn++;
    const taken = wants.flatMap((kind) => {
      const one = ready[kind][0];
      if (!one || last.get(one) === turn || !(must || rested(one))) return [];
      ready[kind].push(ready[kind].shift()!);
      last.set(one, turn);
      return one;
    });
    given.set(name, taken);
    more(taken.length + 2);
  }
  return given.get(name)!;
}

// The pictures for a page: none, one, or six creatures set out as in a cabinet.
export function pictures(layout: number, small: boolean, chance: () => number) {
  const roll = chance();
  if (roll > (small ? 0.84 : 0.82)) return [];
  if (small) return sprigs(String(layout), [roll < 0.42 ? 'plants' : 'creatures']);
  if (roll < 0.11 && ready.creatures.slice(0, 6).filter(rested).length === 6) return sprigs(String(layout), Array<Kind>(6).fill('creatures'));
  return sprigs(String(layout), [roll < 0.22 ? 'creatures' : roll < 0.62 ? 'plants' : 'plates']);
}

// The two colours a page's pictures are mostly painted in, made deep enough to
// write with. A page of writing takes them from the plate it faces.
const mixed = new Map<string, string[] | undefined>();
export function colours(layout: number): string[] | undefined {
  const name = String(layout);
  if (mixed.has(name)) return mixed.get(name);
  const from = given.get(name);
  if (!from?.length) return undefined;
  const bins = Array.from({ length: 18 }, () => [0, 0, 0]); // how much, how vivid, how light
  const small = document.createElement('canvas');
  small.width = small.height = 48;
  const pen = small.getContext('2d', { willReadFrequently: true })!;
  for (const image of from) {
    pen.clearRect(0, 0, 48, 48);
    pen.drawImage(image, 0, 0, 48, 48);
    const { data } = pen.getImageData(0, 0, 48, 48);
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255];
      const [high, low] = [Math.max(r, g, b), Math.min(r, g, b)];
      const c = high - low;
      if (data[i + 3] < 70 || c < 0.16) continue;
      const hue = (high === r ? ((g - b) / c + 6) % 6 : high === g ? (b - r) / c + 2 : (r - g) / c + 4) * 3;
      // Leaves are everywhere: let the flower speak first.
      const much = c * c * (hue > 3 && hue < 9 ? 0.3 : 1) * (data[i + 3] / 255);
      const bin = bins[Math.floor(hue) % 18];
      bin[0] += much;
      bin[1] += much * hue;
      bin[2] += much * c;
    }
  }
  const order = bins.map((b, i) => [b[0], i]).sort((a, b) => b[0] - a[0]);
  const write = (i: number) => {
    const [much, hue, vivid] = bins[i];
    const h = (hue / much) * 20;
    // Greens are kept to the green of leaves.
    if (h > 62 && h < 170) return hex(h * 0.6 + 48, 0.27, 0.31);
    return hex(h, Math.max(0.42, Math.min(0.68, (vivid / much) * 1.15)), h > 35 && h < 75 ? 0.36 : h > 190 && h < 300 ? 0.42 : 0.38);
  };
  const apart = (i: number, j: number) => Math.min(Math.abs(i - j), 18 - Math.abs(i - j));
  const first = order[0];
  const second = order.find(([much, i]) => apart(i, first[1]) > 3 && much > first[0] * 0.02);
  const pair = first[0] > 2 ? [write(first[1]), second ? write(second[1]) : '#4d6146'] : undefined;
  mixed.set(name, pair);
  return pair;
}
function hex(h: number, s: number, l: number) {
  const at = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
  };
  return `#${at(0)}${at(8)}${at(4)}`;
}

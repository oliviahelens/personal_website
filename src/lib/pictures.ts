// Plates out of old books, fetched a few at a time as the pages turn. A page
// keeps the picture it was first given, and none comes round again until the
// rest that have arrived have had their turn.
type Kind = 'plates' | 'creatures';
const waiting: [Kind, string][] = [];
const ready: Record<Kind, HTMLCanvasElement[]> = { plates: [], creatures: [] };
const given = new Map<number, HTMLCanvasElement[]>();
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
export const arrived = () => ready.plates.length + ready.creatures.length;

export function gather(list: Record<Kind, string[]>, first: number, then: () => void) {
  came = then;
  for (const kind of ['plates', 'creatures'] as const) for (const src of list[kind]) waiting.push([kind, src]);
  waiting.sort(() => Math.random() - 0.5);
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

// The pictures for a page: none, one, or six creatures set out as in a cabinet.
export function pictures(layout: number, small: boolean, chance: () => number) {
  if (!given.has(layout)) {
    const many = !small && chance() < 0.22 && ready.creatures.length >= 6;
    const kind = small || many || chance() < 0.35 ? 'creatures' : 'plates';
    const from = ready[kind].length ? ready[kind] : ready.creatures;
    const taken = chance() < (small ? 0.75 : 0.72) ? from.splice(0, many ? 6 : 1) : [];
    from.push(...taken);
    given.set(layout, taken);
    more(taken.length + 2);
  }
  return given.get(layout)!;
}

// Plates out of old books, fetched a few at a time as the pages turn. A page
// keeps the picture it was first given, and none comes round again until the
// rest that have arrived have had their turn.
type Kind = 'plates' | 'creatures';
const waiting: [Kind, string][] = [];
const ready: Record<Kind, HTMLCanvasElement[]> = { plates: [], creatures: [] };
const given = new Map<number, HTMLCanvasElement[]>();
let busy = 0;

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

export function gather(list: Record<Kind, string[]>, first: number) {
  for (const kind of ['plates', 'creatures'] as const) for (const src of list[kind]) waiting.push([kind, src]);
  waiting.sort(() => Math.random() - 0.5);
  more(first);
}

export function more(count = 1) {
  for (; count > 0 && waiting.length && busy < 6; count--) {
    const [kind, src] = waiting.pop()!;
    const image = new Image();
    image.src = src;
    busy++;
    image
      .decode()
      .then(() => ready[kind].unshift(lift(image)))
      .catch(() => {})
      .finally(() => busy--);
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
    more(taken.length || 1);
  }
  return given.get(layout)!;
}

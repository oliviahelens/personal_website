// Chooses one of several, for a page, that the last few pages did not have. The same
// page always gets the same one again.
const chosen = new Map<string, unknown>();
const lately = new Map<string, unknown[]>();
export function unlike<T>(what: string, page: string | number, from: T[], chance: () => number, apart = 2): T {
  const name = `${what} ${page}`;
  const roll = chance();
  if (!chosen.has(name)) {
    const last = lately.get(what) ?? [];
    const free = from.filter((one) => !last.includes(one));
    const one = (free.length ? free : from)[Math.floor(roll * (free.length || from.length))];
    chosen.set(name, one);
    lately.set(what, [one, ...last].slice(0, apart));
    if (chosen.size > 400) chosen.delete(chosen.keys().next().value!);
  }
  return chosen.get(name) as T;
}
export const upto = (n: number) => Array.from({ length: n }, (_, i) => i);

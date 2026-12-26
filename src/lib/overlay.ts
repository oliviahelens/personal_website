// Something laid exactly over a picture, and measured as the picture's scan is: a
// second tile in the same place, since the browser puts anything absolute in the
// gallery's columns astray.
const SVG = 'http://www.w3.org/2000/svg';

export const shape = <K extends keyof SVGElementTagNameMap>(name: K, attributes: Record<string, string | number> = {}) => {
  const it = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attributes)) it.setAttribute(k, String(v));
  return it;
};

export function overlay(picture: HTMLImageElement, [w, h]: readonly [number, number], ...inside: SVGElement[]) {
  Object.assign(picture.parentElement!.style, { display: 'grid', gridTemplateColumns: '100%' });
  picture.style.gridArea = '1 / 1';
  const sheet = shape('svg', { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  Object.assign(sheet.style, { gridArea: '1 / 1', position: 'relative', width: '100%', height: '100%', pointerEvents: 'none' });
  sheet.append(...inside);
  picture.after(sheet);
  return sheet;
}

export async function load(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

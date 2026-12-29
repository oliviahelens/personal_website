// A gradient sprayed on rather than printed: every speck looks up its colour a little
// way off from where it is, so one colour breaks up into the next as an airbrush does.
type Colour = [number, number, number];

const read = (css: string): Colour => {
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
  pen.fillStyle = css;
  pen.fillRect(0, 0, 1, 1);
  return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3) as Colour;
};
// Mostly near nought, and never further than 1 either way.
const stray = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;

// `where` gives the place in the colours, 0 to 1, of a point in the picture, also 0 to 1.
export async function spray(w: number, h: number, colours: string[], where: (x: number, y: number) => number, spread: number, tooth = 7) {
  const sheet = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
  const pen = sheet.getContext('2d')!;
  const picture = pen.createImageData(sheet.width, sheet.height);
  const stops = colours.map(read);
  const ramp = Array.from({ length: 512 }, (_, i) => {
    const t = (i / 511) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(t));
    return stops[k].map((v, n) => v + (stops[k + 1][n] - v) * (t - k));
  });
  for (let y = 0, at = 0; y < sheet.height; y++)
    for (let x = 0; x < sheet.width; x++, at += 4) {
      const t = where(x / sheet.width, y / sheet.height) + stray() * spread;
      const colour = ramp[Math.max(0, Math.min(511, Math.round(t * 511)))];
      const fleck = stray() * tooth;
      for (let n = 0; n < 3; n++) picture.data[at + n] = colour[n] + fleck;
      picture.data[at + 3] = 255;
    }
  pen.putImageData(picture, 0, 0);
  const file = await new Promise<Blob | null>((done) => sheet.toBlob(done));
  return URL.createObjectURL(file!);
}

// One colour, sprayed onto nothing: `where` gives how much of it there is, 0 to 1, at a point
// of the picture, and it breaks up into loose specks as it thins.
export async function haze(w: number, h: number, colour: string, where: (x: number, y: number) => number, spread: number) {
  const sheet = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
  const pen = sheet.getContext('2d')!;
  const picture = pen.createImageData(sheet.width, sheet.height);
  const [r, g, b] = read(colour);
  for (let y = 0, at = 0; y < sheet.height; y++)
    for (let x = 0; x < sheet.width; x++, at += 4) {
      const much = where(x / sheet.width, y / sheet.height);
      if (much > 0) picture.data.set([r, g, b, 255 * Math.max(0, Math.min(1, much + stray() * spread * Math.min(1, much * 4)))], at);
    }
  pen.putImageData(picture, 0, 0);
  const file = await new Promise<Blob | null>((done) => sheet.toBlob(done));
  return URL.createObjectURL(file!);
}

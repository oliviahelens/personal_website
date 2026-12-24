// The three newest essays for the home page (runs as a `prebuild` step, and the
// site rebuilds daily). Reads the Substack feed, then writes their titles to
// src/data/writing.json and small copies of their cover paintings to
// public/writing/. Both are committed, so if anything here fails, the last
// saved essays stand in and the build carries on.

import { mkdir, writeFile } from 'node:fs/promises';

const FEED = 'https://writing.oliviahelens.com/feed';
const COUNT = 3;
const DATA = new URL('../src/data/writing.json', import.meta.url);
const COVERS = new URL('../public/writing/', import.meta.url);

// Covers are cut square around whatever stands out most. Where that goes wrong,
// this says how far from the left (0 to 1) to cut instead, by essay address.
const CUT_FROM = {
  'biosecurity-ai-and-the-culture-war': 0.11, // keeps both of Goya's fighters
};

const get = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res;
};
const field = (item, tag) =>
  (item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`))?.[1] ?? '').trim();

try {
  const sharp = (await import('sharp')).default;
  const posts = (await (await get(FEED)).text())
    .split('<item>')
    .slice(1)
    .map((item) => ({
      title: field(item, 'title'),
      link: field(item, 'link'),
      date: field(item, 'pubDate'),
      image: item.match(/<enclosure url="([^"]+)"/)?.[1].replaceAll('&amp;', '&'),
    }))
    .filter((p) => p.title && p.link.startsWith('https://') && !Number.isNaN(Date.parse(p.date)))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, COUNT);
  if (!posts.length) throw new Error('no essays in the feed');

  await mkdir(COVERS, { recursive: true });
  const saved = await Promise.all(
    posts.map(async ({ image, ...post }) => {
      if (!image) return post;
      try {
        // Named for the picture, so a changed cover gets a new address.
        const name = `${image.split('/').at(-1).replace(/[^a-z0-9-].*$/i, '')}-square.webp`;
        const data = Buffer.from(await (await get(image)).arrayBuffer());
        const picture = sharp(data);
        const from = CUT_FROM[post.link.split('/').at(-1)];
        if (from !== undefined) {
          const { width, height } = await picture.metadata();
          const side = Math.min(width, height);
          picture.extract({ left: Math.min(Math.round(width * from), width - side), top: 0, width: side, height: side });
        }
        await picture
          .resize(480, 480, { fit: 'cover', position: sharp.strategy.attention })
          .webp({ quality: 80 })
          .toFile(new URL(name, COVERS).pathname);
        return { ...post, cover: `/writing/${name}` };
      } catch (e) {
        console.warn(`[writing] no cover for "${post.title}": ${e.message}`);
        return post;
      }
    }),
  );
  await writeFile(DATA, `${JSON.stringify(saved, null, 2)}\n`);
  console.log(`[writing] ${saved.length} essays, ${saved.filter((p) => p.cover).length} covers`);
} catch (e) {
  console.warn(`[writing] kept the saved essays: ${e.message}`);
}

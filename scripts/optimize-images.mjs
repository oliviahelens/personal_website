// Build-time responsive images (runs as a `prebuild` step, after optimize-artwork).
//
// - Book covers: Open Library serves most covers by redirecting to an archive.org
//   node that unpacks each one from a zip on every request, so a shelf of ~200
//   covers loads slowly. Each cover is downloaded once, shrunk to a small WebP
//   and served from this site instead.
// - Self-hosted artwork: WebP copies at a few widths, so a phone or a laptop
//   gets only the size it needs, plus each image's dimensions so the page can
//   reserve its space (which is also what lets lazy loading work).
//
// Output: public/_optimized/ (gitignored; the deploy workflow caches it between
// builds, so covers are fetched once, not daily) and a manifest the pages read,
// src/data/optimized-images.json. File names carry a hash of their source and
// settings, so a changed cover or artwork gets a fresh file and stale ones are
// removed. Fails soft: anything that can't be fetched keeps its original URL.

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';

let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.warn('[optimize-images] sharp unavailable; pages will use original images');
  process.exit(0);
}

const ROOT = new URL('../', import.meta.url);
const PUBLIC = new URL('public/', ROOT);
const OUT = new URL('public/_optimized/', ROOT);
const MANIFEST = new URL('src/data/optimized-images.json', ROOT);
const UA = 'oliviahelens-reading/1.0 (https://oliviahelens.com)';

const COVER = { width: 300, quality: 72 }; // shelf covers show at ~100–160px wide
// If Open Library is down, stop fetching after this long; the rest stay remote
// this time and are tried again on the next build.
const FETCH_BUDGET_MS = 4 * 60 * 1000;
const ART = { widths: [500, 960], quality: 78 }; // plus the full width (≤1400px)

const hash = (data) => createHash('sha1').update(data).digest('hex').slice(0, 12);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchImage(url, attempt = 0) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return Buffer.from(await res.arrayBuffer()); // sharp rejects anything that isn't an image
  } catch (err) {
    if (attempt < 2) {
      await sleep(1000 * 2 ** attempt);
      return fetchImage(url, attempt + 1);
    }
    throw err;
  }
}

// Run `fn` over `items` with at most `limit` in flight at once.
async function pool(items, limit, fn) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

// The colour a book's spine should be: the cover's most common colour, weighted
// towards saturated ones so a white or black background doesn't always win.
async function spineColor(file) {
  const { data, info } = await sharp(file)
    .resize(40, 60, { fit: 'fill' })
    .removeAlpha()
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const bins = new Map();
  for (let i = 0; i < data.length; i += info.channels) {
    const rgb = [data[i], data[i + 1], data[i + 2]];
    const key = rgb.map((v) => v >> 5).join();
    const bin = bins.get(key) ?? { score: 0, n: 0, sum: [0, 0, 0] };
    bin.score += 0.35 + (Math.max(...rgb) - Math.min(...rgb)) / 255;
    bin.n++;
    rgb.forEach((v, c) => (bin.sum[c] += v));
    bins.set(key, bin);
  }
  const best = [...bins.values()].sort((a, b) => b.score - a.score)[0];
  return best.sum.map((v) => Math.round(v / best.n));
}

await mkdir(new URL('covers/', OUT), { recursive: true });
await mkdir(new URL('artwork/', OUT), { recursive: true });
const keep = new Set(); // every output file still in use, relative to OUT
const manifest = { covers: {}, spines: {}, artwork: {} };

// ---------------------------------------------------------------------------
// Book covers
// ---------------------------------------------------------------------------

const books = JSON.parse(await readFile(new URL('src/data/books.json', ROOT), 'utf8'));
const coverUrls = [...new Set(books.map((b) => b.cover).filter(Boolean))];
const stats = { cached: 0, made: 0, failed: 0 };
const deadline = Date.now() + FETCH_BUDGET_MS;

await pool(coverUrls, 6, async (url) => {
  try {
    const local = url.startsWith('/');
    const input = local ? await readFile(new URL(url.slice(1), PUBLIC)) : null;
    // Remote covers are keyed by URL (fetched once); local ones by content.
    const rel = `covers/${hash(`${local ? hash(input) : url}|${COVER.width}|${COVER.quality}`)}.webp`;
    if (existsSync(new URL(rel, OUT))) stats.cached++;
    else {
      if (!local && Date.now() > deadline) throw new Error('out of time this build');
      const img = sharp(input ?? (await fetchImage(url)), { failOn: 'none' });
      const { width = 0 } = await img.metadata();
      if (width < 20) throw new Error('placeholder image');
      const out = await img
        .rotate()
        .resize({ width: COVER.width, withoutEnlargement: true })
        .webp({ quality: COVER.quality })
        .toBuffer();
      await writeFile(new URL(rel, OUT), out);
      stats.made++;
    }
    keep.add(rel);
    manifest.covers[url] = `/_optimized/${rel}`;
    // From a buffer: sharp can't take a file URL.
    manifest.spines[url] = await spineColor(await readFile(new URL(rel, OUT)));
  } catch (err) {
    stats.failed++;
    console.warn(`[optimize-images] cover kept remote (${err.message}): ${url}`);
  }
});
console.log(
  `[optimize-images] covers: ${stats.made} new, ${stats.cached} cached, ${stats.failed} kept remote`,
);

// ---------------------------------------------------------------------------
// Self-hosted artwork
// ---------------------------------------------------------------------------

const ART_DIR = new URL('artwork/', PUBLIC);
const names = (await readdir(ART_DIR).catch(() => [])).filter((n) => /\.(jpe?g|png|webp)$/i.test(n));
let made = 0;

for (const name of names) {
  try {
    const input = await readFile(new URL(name, ART_DIR));
    const img = sharp(input, { failOn: 'none' });
    const meta = await img.metadata();
    const turned = (meta.orientation ?? 1) >= 5; // EXIF 5–8 swap width and height
    const width = turned ? meta.height : meta.width;
    const height = turned ? meta.width : meta.height;
    if (!width || !height) throw new Error('unreadable dimensions');

    const key = hash(`${hash(input)}|${ART.quality}`);
    const base = basename(name, extname(name));
    const widths = [...ART.widths.filter((w) => w < width), width];
    const variants = [];
    for (const w of widths) {
      const rel = `artwork/${base}-${key}-${w}.webp`;
      if (!existsSync(new URL(rel, OUT))) {
        const out = await sharp(input, { failOn: 'none' })
          .rotate()
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: ART.quality })
          .toBuffer();
        await writeFile(new URL(rel, OUT), out);
        made++;
      }
      keep.add(rel);
      variants.push({ w, src: `/_optimized/${rel}` });
    }
    // Fallback src: the largest variant no wider than 960px.
    const fallback = variants.filter((v) => v.w <= 960).at(-1) ?? variants[0];
    manifest.artwork[`/artwork/${name}`] = {
      src: fallback.src,
      srcset: variants.map((v) => `${v.src} ${v.w}w`).join(', '),
      width,
      height,
    };
  } catch (err) {
    console.warn(`[optimize-images] skip artwork ${name}: ${err.message}`);
  }
}
console.log(`[optimize-images] artwork: ${names.length} images, ${made} new variants`);

// ---------------------------------------------------------------------------
// Drop files nothing refers to any more, then write the manifest.
// ---------------------------------------------------------------------------

for (const dir of ['covers', 'artwork']) {
  for (const file of await readdir(new URL(`${dir}/`, OUT))) {
    if (!keep.has(`${dir}/${file}`)) await rm(new URL(`${dir}/${file}`, OUT));
  }
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 1) + '\n');

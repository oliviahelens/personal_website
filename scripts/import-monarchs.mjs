// The year on /monarchs: how often monarchs are seen in each two-degree square
// of North America, week by week, over every year on iNaturalist. Written to
// src/data/monarchs.json. It hardly changes, so this is run by hand:
//
//   node scripts/import-monarchs.mjs counts.json
//
// The raw counts are kept in the file named, so a stopped run picks up where it
// left off (about 20 minutes from nothing, at a request a second).
//
// People look in some places and weeks far more than others, so a count of
// monarchs is mostly a map of people. The page therefore shows monarchs as a
// share of all the wildlife recorded in the same square and week.

import { readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../src/data/monarchs.json', import.meta.url);
const [south, west, step, rows, cols] = [14, -128, 2, 21, 35];
const FAIR = 60; // Sightings a square needs before its share is taken at its word.
const cache = process.argv[2];
if (!cache) throw new Error('Name a file to keep the raw counts in.');

const counts = await readFile(cache, 'utf8').then(JSON.parse, () => ({}));
const land = await readFile(OUT, 'utf8').then((s) => JSON.parse(s).land, () => null);
for (const [kind, taxon] of [['monarch', '48662'], ['all', null]])
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const [lat, lng] = [south + r * step, west + c * step];
      const key = `${kind}:${lat}:${lng}`;
      if (counts[key] || (land && land[r][c] === '0')) continue;
      const query = new URLSearchParams({
        interval: 'week_of_year', verifiable: 'true', captive: 'false',
        swlat: lat, swlng: lng, nelat: lat + step, nelng: lng + step, ...(taxon && { taxon_id: taxon }),
      });
      const res = await fetch(`https://api.inaturalist.org/v1/observations/histogram?${query}`, { headers: { 'User-Agent': 'migration-map/1.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}; run it again in a few minutes to go on from here`);
      counts[key] = Object.values((await res.json()).results.week_of_year);
      await writeFile(cache, JSON.stringify(counts));
      await new Promise((r) => setTimeout(r, 1100));
    }

const each = (make) => Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => make(r, c)));
const weeks = (make) => Array.from({ length: 52 }, (_, w) => make(w));
const raw = (kind) => each((r, c) => {
  const v = counts[`${kind}:${south + r * step}:${west + c * step}`] ?? [];
  return weeks((w) => (v[w] ?? 0) + (w === 51 ? v[52] ?? 0 : 0));
});
// Each square and week leans a little on the ones beside it.
const soften = (grid) => each((r, c) => weeks((w) => {
  let sum = 0;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const v = grid[r + i]?.[c + j];
      if (v) sum += (i ? 0.25 : 1) * (j ? 0.25 : 1) * (v[(w + 51) % 52] + 2 * v[w] + v[(w + 1) % 52]) / 4;
    }
  return sum;
}));
// Stored as a byte each, on a square-root scale so thin places still show.
const pack = (grid, full) => Buffer.from(grid.flat(2).map((v) => Math.round(255 * Math.sqrt(Math.min(1, v / full))))).toString('base64');
const top = (grid, q) => grid.flat(2).filter((v) => v > 0).sort((a, b) => b - a).at(Math.floor(grid.flat(2).filter((v) => v > 0).length * q));

const [monarchs, all] = [soften(raw('monarch')), soften(raw('all'))];
const share = each((r, c) => weeks((w) => monarchs[r][c][w] / (all[r][c][w] + FAIR)));
const full = { share: top(share, 0.02), count: top(monarchs, 0.02) };
await writeFile(OUT, `${JSON.stringify({
  south, west, step, rows, cols, full,
  share: pack(share, full.share),
  count: pack(monarchs, full.count),
  land: each((r, c) => (counts[`all:${south + r * step}:${west + c * step}`] ? 1 : 0)).map((row) => row.join('')),
})}\n`);
console.log(`[monarchs] the fullest squares: ${(100 * full.share).toFixed(2)}% of all sightings, ${Math.round(full.count)} seen in a week`);

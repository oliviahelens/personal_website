// Monarchs seen in the last seven days, for /monarchs (runs as a `prebuild`
// step, and the site rebuilds daily). Asks iNaturalist, and saves the places to
// src/data/monarchs-now.json, rounded to a tenth of a degree since many are
// people's gardens. The file is committed, so if anything here fails, the last
// saved week stands in and the build carries on.

import { writeFile } from 'node:fs/promises';

const OUT = new URL('../src/data/monarchs-now.json', import.meta.url);
const day = (ago) => new Date(Date.now() - ago * 864e5).toISOString().slice(0, 10);
const query = new URLSearchParams({
  taxon_id: '48662', verifiable: 'true', captive: 'false',
  d1: day(7), d2: day(0), swlat: '14', swlng: '-128', nelat: '56', nelng: '-58',
  order_by: 'observed_on', per_page: '200',
});

try {
  const places = new Map();
  let total = 0;
  for (let page = 1; page <= 5; page++) {
    query.set('page', String(page));
    const res = await fetch(`https://api.inaturalist.org/v1/observations?${query}`, {
      headers: { 'User-Agent': 'migration-map/1.0' }, signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { total_results, results } = await res.json();
    total = total_results;
    for (const { location } of results) {
      const at = location?.split(',').map((n) => Math.round(n * 10) / 10);
      if (at?.length === 2 && at.every(Number.isFinite)) places.set(at.join(), at);
    }
    if (page * 200 >= total) break;
    await new Promise((r) => setTimeout(r, 1100));
  }
  await writeFile(OUT, `${JSON.stringify({ date: day(0), total, places: [...places.values()] })}\n`);
  console.log(`[monarchs] ${total} seen this week, in ${places.size} places`);
} catch (e) {
  console.warn(`[monarchs] kept the saved week: ${e.message}`);
}

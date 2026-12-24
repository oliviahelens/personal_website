// Import a Goodreads library export into src/data/books.json.
//
// Goodreads shut off its shelf RSS feeds (and logged-out shelf pages) in late
// October 2026, so the reading page now builds from a static snapshot instead.
// To refresh it: Goodreads → My Books → Import and export → Export Library, then
//
//   node scripts/import-goodreads.mjs path/to/goodreads_library_export.csv
//
// Only the fields the page shows are kept (the raw export also carries reviews,
// owned copies, etc., and this repo is public). Covers come from each book's own
// Goodreads page, so they show the edition on the shelf. Open Library is the
// fallback, by ISBN and then a title/author search; its covers can be tiny,
// cropped or from another language, so check those by eye. Covers already in
// books.json are reused, so a refresh only looks up books that are new since
// the last import.

import { readFile, writeFile, mkdir } from 'node:fs/promises';

const OUT = new URL('../src/data/books.json', import.meta.url);
const SHELVES = new Set(['currently-reading', 'read']);
const UA = 'oliviahelens-reading/1.0 (https://oliviahelens.com)';

const csvPath = process.argv[2];
if (!csvPath) {
  console.error('usage: node scripts/import-goodreads.mjs <goodreads_library_export.csv>');
  process.exit(1);
}

// Minimal RFC 4180 parser: quoted fields, doubled quotes, newlines in quotes.
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((f) => f !== ''));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ''])));
}

const isbnOf = (v) => (v || '').replace(/[="\s]/g, '');
const dateOf = (v) => (v ? v.replace(/\//g, '-') : null); // 2026/09/07 → 2026-09-07

async function ok(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': UA }, redirect: 'follow' });
    return res.ok;
  } catch { return false; }
}

// The cover on the book's Goodreads page. Goodreads sometimes answers with a
// page that has no image in it, so ask a few times.
async function goodreadsCover(id) {
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1000 * attempt));
    try {
      const res = await fetch(`https://www.goodreads.com/book/show/${id}`, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(20000),
      });
      const url = (await res.text()).match(/og:image" content="([^"]+)"/)?.[1];
      // Books without a cover get a stock "no photo" picture from elsewhere.
      if (url) return url.includes('compressed.photo.goodreads.com/books/') ? url : '';
    } catch {}
  }
  return '';
}

async function findCover(book, isbns) {
  const own = await goodreadsCover(book.id);
  if (own) return own;
  for (const isbn of isbns) {
    const url = `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;
    if (await ok(`${url}?default=false`)) return url;
  }
  // Search by title (series suffix stripped) and author.
  const title = book.title.replace(/\s*\([^)]*#[^)]*\)\s*$/, '').split(':')[0];
  const q = new URLSearchParams({ title, author: book.author, limit: '1', fields: 'cover_i' });
  try {
    const res = await fetch(`https://openlibrary.org/search.json?${q}`, { headers: { 'User-Agent': UA } });
    const id = (await res.json())?.docs?.[0]?.cover_i;
    if (id) return `https://covers.openlibrary.org/b/id/${id}-L.jpg`;
  } catch {}
  return '';
}

const rows = parseCsv((await readFile(csvPath, 'utf8')).replace(/^﻿/, ''));
let previous = {};
try {
  for (const b of JSON.parse(await readFile(OUT, 'utf8'))) previous[b.id] = b.cover;
} catch {}

const books = [];
let looked = 0, found = 0;
for (const r of rows) {
  const shelves = r['Bookshelves'].split(',').map((s) => s.trim()).filter(Boolean);
  const shelf = r['Exclusive Shelf'];
  const favorite = shelves.includes('favorites');
  if (!SHELVES.has(shelf) && !favorite) continue;
  const book = {
    id: r['Book Id'],
    title: r['Title'],
    author: r['Author'],
    rating: Number(r['My Rating']) || 0,
    readAt: dateOf(r['Date Read']),
    dateAdded: dateOf(r['Date Added']),
    shelf,
    favorite,
    cover: '',
  };
  if (previous[book.id]) book.cover = previous[book.id];
  else {
    looked++;
    book.cover = await findCover(book, [isbnOf(r['ISBN13']), isbnOf(r['ISBN'])].filter(Boolean));
    if (book.cover) found++;
    process.stdout.write(`\r[import-goodreads] covers: ${found}/${looked}`);
  }
  books.push(book);
}

await mkdir(new URL('.', OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(books, null, 1) + '\n');
console.log(`\n[import-goodreads] wrote ${books.length} books (${books.filter((b) => !b.cover).length} without covers)`);

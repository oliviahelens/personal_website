// Reading shelves, from a Goodreads library export.
//
// Goodreads shut off its per-shelf RSS feeds (and logged-out shelf pages) in
// late October 2026, so there is nothing left to fetch at build time. Instead,
// scripts/import-goodreads.mjs turns a Goodreads CSV export into
// src/data/books.json (with Open Library covers), and this file reads that.

import data from '../data/books.json';
// Goodreads IDs of books kept on Goodreads but left off this page.
import hidden from '../data/hidden-books.json';
import { coverFor, spineFor } from './images';

export interface Book {
  title: string;
  author: string;
  link: string;
  cover: string;
  spine: [number, number, number] | null; // cover colour, for the drawn shelf
  rating: number; // 0–5, 0 means unrated
  readAt: Date | null;
  dateAdded: Date | null;
}

interface Row {
  id: string;
  title: string;
  author: string;
  rating: number;
  readAt: string | null;
  dateAdded: string | null;
  shelf: string;
  favorite: boolean;
  cover: string;
}

const toDate = (s: string | null) => {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.valueOf()) ? null : d;
};

const toBook = (r: Row): Book => ({
  title: r.title,
  author: r.author,
  link: `https://www.goodreads.com/book/show/${r.id}`,
  cover: coverFor(r.cover),
  spine: spineFor(r.cover),
  rating: r.rating,
  readAt: toDate(r.readAt),
  dateAdded: toDate(r.dateAdded),
});

const byReadDesc = (a: Book, b: Book) =>
  (b.readAt?.valueOf() ?? b.dateAdded?.valueOf() ?? 0) -
  (a.readAt?.valueOf() ?? a.dateAdded?.valueOf() ?? 0);

const byAddedDesc = (a: Book, b: Book) =>
  (b.dateAdded?.valueOf() ?? 0) - (a.dateAdded?.valueOf() ?? 0);

export interface ReadingShelves {
  currentlyReading: Book[];
  read: Book[];
  favorites: Book[];
}

export async function fetchReadingShelves(): Promise<ReadingShelves> {
  const skip = new Set((hidden as { id: string }[]).map((h) => h.id));
  const rows = (data as Row[]).filter((r) => !skip.has(r.id));
  if (!rows.length) console.warn('[books] src/data/books.json is empty');
  const pick = (f: (r: Row) => boolean) => rows.filter(f).map(toBook);
  return {
    currentlyReading: pick((r) => r.shelf === 'currently-reading').sort(byAddedDesc),
    read: pick((r) => r.shelf === 'read').sort(byReadDesc),
    favorites: pick((r) => r.favorite).sort(byReadDesc),
  };
}

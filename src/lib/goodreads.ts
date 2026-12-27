// Reading shelves, from a Goodreads library export.
//
// Goodreads shut off its per-shelf RSS feeds (and logged-out shelf pages) in
// late October 2026, so there is nothing left to fetch at build time. Instead,
// scripts/import-goodreads.mjs turns a Goodreads CSV export into
// src/data/books.json (with Open Library covers), and this file reads that.

import data from '../data/books.json';
// Goodreads IDs of books kept on Goodreads but left off this page.
import hidden from '../data/hidden-books.json';
import { anchorOf, POEMS } from '../data/poems';
import { FILED_UNDER, MORE_PLAYS, MORE_POETRY, MORE_STORIES, NONFICTION, NOVELS, PHILOSOPHY, PLAYS, POETRY, RETITLED, SCIFI, STORIES } from '../data/shelves';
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
  title: RETITLED[r.id] ?? r.title,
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

export interface Shelf {
  label: string;
  books: Book[];
}

const extra = ([title, author]: [string, string]): Book => ({
  title,
  author,
  link: POEMS[title] ? `#${anchorOf(title)}` : `https://www.goodreads.com/search?q=${encodeURIComponent(`${title.replace('G-d', 'God')} ${author}`)}`,
  cover: '',
  spine: null,
  rating: 0,
  readAt: null,
  dateAdded: null,
});

// By author's surname, so everything by one writer stands together, with
// numbered series in order.
const surname = (b: Book) => FILED_UNDER[b.author] ?? b.author.split(' ').at(-1)!;
const part = (b: Book) => Number(b.title.match(/# ?(\d+)[^#]*\)$/)?.[1] ?? 0);
const byAuthor = (a: Book, b: Book) =>
  surname(a).localeCompare(surname(b)) ||
  (surname(a) === 'Grimm' ? 0 : a.author.localeCompare(b.author)) ||
  part(a) - part(b);

const place = (ids: string[], b: Book) => ids.indexOf(b.link.split('/').at(-1)!);

// The bookcase, shelf by shelf. Each book stands on the first shelf that
// claims it, so nothing (a second edition included) appears twice.
export function readingShelves(): Shelf[] {
  const placed = new Set<string>((hidden as { id: string }[]).map((h) => h.id));
  const rows = data as Row[];
  if (!rows.length) console.warn('[books] src/data/books.json is empty');
  const name = (r: Row) => `${r.title}|${r.author}`;
  const take = (f: (r: Row) => boolean) => {
    const found = rows.filter((r) => {
      if (placed.has(r.id) || placed.has(name(r)) || !f(r)) return false;
      placed.add(r.id).add(name(r));
      return true;
    });
    return found.map(toBook);
  };
  const read = (ids: string[]) => take((r) => r.shelf === 'read' && ids.includes(r.id));
  const inOrder = (ids: string[]) => read(ids).sort((a, b) => place(ids, a) - place(ids, b));

  return [
    { label: 'Currently reading', books: take((r) => r.shelf === 'currently-reading').sort(byAddedDesc) },
    { label: 'Favorites', books: take((r) => r.favorite).sort(byAuthor) },
    { label: 'Plays', books: [...read(PLAYS), ...MORE_PLAYS.map(extra)].sort(byAuthor) },
    { label: 'Short stories & novelettes', books: [...read(STORIES), ...MORE_STORIES.map(extra)].sort(byAuthor) },
    { label: 'Science fiction & fantasy', books: read(SCIFI).sort(byAuthor) },
    { label: 'Novels', books: read(NOVELS).sort(byAuthor) },
    { label: 'Philosophy & religion', books: inOrder(PHILOSOPHY) },
    { label: 'Science, essays & nonfiction', books: inOrder(NONFICTION) },
    // Last, being the longest by far.
    { label: 'Poetry', books: [...read(POETRY), ...MORE_POETRY.map(extra)].sort(byAuthor) },
    // Newly imported books wait here until they're given a shelf.
    { label: 'Miscellany', books: take((r) => r.shelf === 'read').sort(byReadDesc) },
  ].filter((s) => s.books.length > 0);
}

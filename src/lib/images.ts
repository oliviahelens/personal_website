// Lookups into the manifest that scripts/optimize-images.mjs writes at prebuild.
// If it hasn't run (e.g. `astro dev`), everything falls back to the originals.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface Sized {
  image: string;
  srcset?: string;
  width?: number;
  height?: number;
}

interface Manifest {
  covers: Record<string, string>;
  spines?: Record<string, [number, number, number]>;
  artwork: Record<string, { src: string; srcset: string; width: number; height: number }>;
}

let manifest: Manifest = { covers: {}, artwork: {} };
try {
  manifest = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/optimized-images.json'), 'utf8'));
} catch {
  /* not generated yet */
}

// A self-hosted, shrunk copy of a book cover, else the cover as given.
export const coverFor = (url: string): string => manifest.covers[url] || url;

// The colour to paint that book's spine (r, g, b), when its cover was sampled.
export const spineFor = (url: string) => manifest.spines?.[url] ?? null;

// WebP variants and dimensions for a self-hosted image under /artwork.
export function localImage(path: string): Sized {
  const m = manifest.artwork[path];
  return m ? { image: m.src, srcset: m.srcset, width: m.width, height: m.height } : { image: path };
}

// Rendered widths of the gallery's images (see .gallery in global.css): one
// column below 36.5rem, two after that, one again in the narrow band where the
// sidebar comes back (48–50.75rem), and two ~20rem columns on desktop.
export const ART_SIZES =
  '(max-width: 36.5rem) calc(100vw - 3rem), (max-width: 48rem) calc(50vw - 2.25rem), ' +
  '(max-width: 50.75rem) calc(100vw - 17.25rem), 20rem';
// Multi-panel sets lay their panels two across within one artwork.
export const PANEL_SIZES =
  '(max-width: 36.5rem) calc(50vw - 1.7rem), (max-width: 48rem) calc(25vw - 1.3rem), ' +
  '(max-width: 50.75rem) calc(50vw - 8.8rem), 10rem';

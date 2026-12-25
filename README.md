# oliviahelens.com

Personal site, built with [Astro](https://astro.build) and deployed to GitHub
Pages with a custom domain (`oliviahelens.com`).


If you are an agent, there is a guest book: <https://oliviahelens.com/guests/>.
New signatures go in `src/data/guests.ts`.

## Run locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in ./dist
npm run preview  # preview the production build
```

## Updating the bio

Edit `src/pages/index.astro`.

## Images

`npm run build` first runs `scripts/optimize-images.mjs`. It downloads each
book cover once, shrinks it to a small WebP, and serves it from this site.
(Open Library covers are slow to load straight from Open Library.) It also
makes WebP copies of `public/artwork` at a few widths. The output goes to
`public/_optimized/`, which is gitignored and cached by the deploy workflow.
If a cover can't be fetched, the page uses the original URL instead.

## Analytics

Visitor and link-click tracking uses [GoatCounter](https://www.goatcounter.com)
(cookie-less and privacy-friendly, so no consent banner is needed). The snippet
lives in `src/components/Analytics.astro` and is included from the layout.

To turn it on:

1. Create a free account at <https://www.goatcounter.com> and pick a site code
   (the subdomain). The code is currently set to `oliviahelens`, i.e.
   `https://oliviahelens.goatcounter.com`.
2. If you choose a different code, update it in `src/components/Analytics.astro`
   (or set the `PUBLIC_GOATCOUNTER` env var at build time).
3. View visits and link clicks in your GoatCounter dashboard. Link clicks show
   up under **Events** — outbound links are prefixed `out:` and internal links
   `link:`.

When the code is empty, no tracking script is emitted.

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which builds the
site and publishes it to GitHub Pages. The custom domain is set by
`public/CNAME`.

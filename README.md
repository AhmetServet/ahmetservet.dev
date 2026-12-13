# ahmetservet.dev

A preview of Ahmet Servet Polat's personal site. Astro renders the pages as static HTML, with English and Turkish routes, a light/dark theme, and a decorative animated background drawn with plain WebGL ([ogl](https://github.com/oframe/ogl)). Projects and writing are MDX files in the repository.

## Local development

Requires Node.js 22+ and pnpm 11.19.0. The résumé preview images are rendered from the PDF with `pdftoppm` (poppler: `brew install poppler`); without it the build still works and the résumé page falls back to the embedded PDF.

```sh
pnpm install
pnpm dev
```

The local preview is at <http://localhost:4321/>. Build with `pnpm build`, then inspect the generated site with `pnpm preview`.

## Coolify

Create a Dockerfile application from this repository and expose container port **80**. Keep **Inject Build Args to Dockerfile** enabled under `Configuration > Advanced`, then add `PUBLIC_BACKGROUND_EFFECT` under `Configuration > Environment Variables` as a **build variable** with the value `grainient` (default) or `silk`. Astro produces static files, so changing a runtime variable without rebuilding the image will not change the animation.

The image serves `dist/` with Nginx using `nginx.conf`: gzip (with precompressed `.gz` files), long-lived caching for hashed `/_astro/` assets, and the Astro 404 pages (`/404.html`, `/tr/404/`). The Dockerfile uses a BuildKit cache mount for the pnpm store, which Coolify supports by default.

## Content

The homepage is available in English at `/` and Turkish at `/tr/`. The header provides the language switch and light/dark theme toggle; the homepage links to the project, writing, résumé, GitHub, LinkedIn, and email. UI copy lives in `src/i18n/en.json` and `src/i18n/tr.json`. Projects are in `src/content/projects/` and writing is in `src/content/writing/`, as `<name>.<locale>.mdx` files. Put images next to the content (for example `src/content/projects/images/`) and reference them with a relative Markdown image; Astro optimizes them to AVIF/WebP, and the image's title becomes its caption. PDFs and short videos can live in `public/`.

The résumé is stored in `public/resume.pdf` and is previewed at `/resume/` and `/tr/resume/`; the page also provides download and new-tab actions. The email address, social links, and other site-wide values are in `src/site.mjs`. The build also produces an RSS feed (`/rss.xml`), a sitemap, `llms.txt`, and Open Graph images under `/og/`.

The background shaders in `src/scripts/ambient/` derive from React Bits; see `LICENSE-REACT-BITS.md`.

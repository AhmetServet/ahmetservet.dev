// Build-time Open Graph images (1200×630 PNG) for the home, project and
// writing pages. Satori lays out text as SVG paths (no system fonts needed),
// then sharp rasterizes it.
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { copy } from '../../i18n/index.mjs';
import { getPosts, getProjects, projectHref, writingHref } from '../../lib/content.mjs';
import { site } from '../../site.mjs';

type Card = { title: string; description: string; label: string };

export const getStaticPaths = (async () => {
  const paths: { params: { route: string }; props: Card }[] = [];
  for (const lang of ['en', 'tr'] as const) {
    const t = copy[lang];
    const prefix = lang === 'tr' ? 'tr/' : '';
    paths.push({ params: { route: `${prefix}home.png` }, props: { title: site.name, description: t.metaDescription, label: t.jobTitle } });
    for (const project of await getProjects(lang)) {
      paths.push({
        params: { route: `${projectHref(lang, project.data.path).slice(1)}index.png` },
        props: { title: project.data.title, description: project.data.description, label: t.nav.work }
      });
    }
  }
  for (const post of await getPosts()) {
    const t = copy[post.data.locale];
    paths.push({
      params: { route: `${writingHref(post.data.locale, post.data.slug).slice(1)}index.png` },
      props: { title: post.data.title, description: post.data.description, label: t.nav.writing }
    });
  }
  return paths;
}) satisfies GetStaticPaths;

const fontFile = (subset: string, weight: number) =>
  readFileSync(join(process.cwd(), 'node_modules/@fontsource/dm-sans/files', `dm-sans-${subset}-${weight}-normal.woff`));
const fonts = [400, 600].flatMap(weight =>
  // Distinct family names: Satori only falls back across families, so
  // latin-ext (ş, ğ, İ…) must be its own family listed after latin.
  ['latin', 'latin-ext'].map(subset => ({ name: subset === 'latin' ? 'DM Sans' : 'DM Sans Ext', data: fontFile(subset, weight), weight: weight as 400 | 600, style: 'normal' as const }))
);

const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });
const clamp = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,;:.]$/, '')}…` : text;

export const GET: APIRoute = async ({ props }) => {
  const { title, description, label } = props as Card;
  const tree = h('div', {
    width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    padding: '72px 84px', fontFamily: 'DM Sans, DM Sans Ext', color: '#262626',
    backgroundImage: 'linear-gradient(115deg, #bcbcbc 0%, #eeeeec 58%, #d2d2d0 100%)'
  }, [
    h('div', { display: 'flex', fontSize: 26, color: '#555554' }, label),
    h('div', { display: 'flex', flexDirection: 'column', gap: 26 }, [
      h('div', { display: 'flex', width: 1032, fontSize: title.length > 48 ? 54 : 64, fontWeight: 600, lineHeight: 1.15, letterSpacing: '-0.02em' }, clamp(title, 90)),
      h('div', { display: 'block', width: 1000, fontSize: 28, lineHeight: 1.45, color: '#555554' }, clamp(description, 150))
    ]),
    h('div', { display: 'flex', justifyContent: 'space-between', fontSize: 26 }, [
      h('div', { display: 'flex', fontWeight: 600 }, site.name),
      h('div', { display: 'flex', color: '#555554' }, new URL(site.url).host)
    ])
  ]);
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};

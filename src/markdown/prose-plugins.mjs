// Sätteri hast plugins for Markdown/MDX prose. They run before Astro's own
// image and heading-id plugins (see @astrojs/markdown-satteri), so ids set
// here are kept and reported in `headings` for the table of contents.
import GithubSlugger from 'github-slugger';
import { readFileSync } from 'node:fs';

const strings = Object.fromEntries(
  ['en', 'tr'].map(lang => [lang, JSON.parse(readFileSync(new URL(`../i18n/${lang}.json`, import.meta.url), 'utf8'))])
);
const t = (ctx, key) => strings[ctx.data?.astro?.frontmatter?.locale === 'tr' ? 'tr' : 'en'][key];
const isBlankText = node => node.type === 'text' && !node.value.trim();

/**
 * A paragraph that only holds an image becomes the bare image, so the image
 * component can render a block-level <figure>. The first image of a document
 * is marked as the likely LCP element.
 */
export const proseImages = () => {
  let count = 0;
  return {
    name: 'prose-images',
    element: {
      filter: ['p'],
      visit(node, ctx) {
        const children = (node.children ?? []).filter(child => !isBlankText(child));
        const [image] = children;
        if (children.length !== 1 || image.type !== 'element' || image.tagName !== 'img') return;
        const properties = { ...image.properties };
        if (count++ === 0) properties.priority = 'true';
        ctx.replaceNode(node, { type: 'element', tagName: 'img', properties, children: [] });
      }
    }
  };
};

/** Stable ids for every heading and a hover anchor link on h2/h3. */
export const proseHeadings = () => {
  const slugger = new GithubSlugger();
  return {
    name: 'prose-headings',
    element: {
      filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      visit(node, ctx) {
        const text = ctx.textContent(node);
        let id = node.properties?.id;
        if (typeof id !== 'string') {
          id = slugger.slug(text);
          ctx.setProperty(node, 'id', id);
        }
        if (node.tagName !== 'h2' && node.tagName !== 'h3') return;
        // The link has no text content (its "#" comes from CSS), so the
        // heading text Astro collects for the table of contents stays clean.
        ctx.appendChild(node, {
          type: 'element',
          tagName: 'a',
          properties: { className: ['heading-anchor'], href: `#${id}`, ariaLabel: `${t(ctx, 'headingAnchor')}: ${text}` },
          children: []
        });
      }
    }
  };
};

/** Wraps tables so wide ones scroll horizontally instead of overflowing on phones. */
export const proseTables = () => ({
  name: 'prose-tables',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      ctx.wrapNode(node, {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'], role: 'region', tabIndex: 0, ariaLabel: t(ctx, 'tableRegion') },
        children: []
      });
    }
  }
});

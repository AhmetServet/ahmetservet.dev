import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import { proseHeadings, proseImages, proseTables } from './src/markdown/prose-plugins.mjs';

export default defineConfig({
  site: 'https://ahmetservet.dev',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  // Small site: inline CSS to drop the render-blocking stylesheet request.
  build: { inlineStylesheets: 'always' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'tr'],
    routing: { prefixDefaultLocale: false }
  },
  markdown: {
    // Plugin entries are factories, so each document gets fresh state.
    processor: satteri({ hastPlugins: [proseImages, proseHeadings, proseTables] }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false
    }
  },
  integrations: [
    mdx(),
    sitemap({
      filter: page => !/\/404\/?$/.test(new URL(page).pathname),
      i18n: { defaultLocale: 'en', locales: { en: 'en', tr: 'tr' } }
    })
  ],
  vite: { plugins: [tailwindcss()] }
});

import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { copy } from '../i18n/index.mjs';
import { getPosts, writingHref } from '../lib/content.mjs';
import { site } from '../site.mjs';

export const GET: APIRoute = async context => {
  const posts = await getPosts();
  return rss({
    title: site.name,
    description: copy.en.metaDescription,
    site: context.site ?? site.url,
    customData: '<language>en</language>',
    items: posts.map(post => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: new Date(post.data.publishedAt),
      link: writingHref(post.data.locale, post.data.slug),
      customData: `<dc:language>${post.data.locale}</dc:language>`
    })),
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' }
  });
};

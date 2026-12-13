import { getCollection } from 'astro:content';
import { localePath } from '../i18n/index.mjs';

export const projectHref = (lang, path) => localePath(lang, `/projects/${path}/`);
export const writingHref = (lang, slug) => localePath(lang, `/writing/${slug}/`);

export async function getProjects(lang) {
  return (await getCollection('projects', ({ data }) => data.locale === lang))
    .sort((a, b) => a.data.order - b.data.order);
}

/** All posts, newest first. */
export async function getPosts() {
  return (await getCollection('writing'))
    .sort((a, b) => Date.parse(b.data.publishedAt) - Date.parse(a.data.publishedAt));
}

/**
 * Posts to list for a locale: the post in that locale when it exists,
 * otherwise the other language's version (rendered with its own `lang`).
 */
export async function getPostsFor(lang) {
  const posts = await getPosts();
  const bySlug = new Map();
  for (const post of posts) {
    const current = bySlug.get(post.data.slug);
    if (!current || post.data.locale === lang) bySlug.set(post.data.slug, post);
  }
  return [...bySlug.values()]
    .sort((a, b) => Date.parse(b.data.publishedAt) - Date.parse(a.data.publishedAt));
}

export async function getTranslation(collection, entry, lang) {
  const key = collection === 'projects' ? 'path' : 'slug';
  const matches = await getCollection(collection, ({ data }) => data.locale === lang && data[key] === entry.data[key]);
  return matches[0];
}

export function readingMinutes(body = '') {
  const words = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 225));
}

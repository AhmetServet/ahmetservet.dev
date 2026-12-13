// A plain-text map of the site for AI agents (https://llmstxt.org).
import type { APIRoute } from 'astro';
import { copy } from '../i18n/index.mjs';
import { getPosts, getProjects, projectHref, writingHref } from '../lib/content.mjs';
import { site } from '../site.mjs';

const url = (path: string) => new URL(path, site.url).href;

export const GET: APIRoute = async () => {
  const t = copy.en;
  const projects = await getProjects('en');
  const posts = await getPosts();
  const lines = [
    `# ${site.name}`,
    '',
    `> ${t.introRest}`,
    '',
    `Contact: ${site.email} · [GitHub](${site.github}) · [LinkedIn](${site.linkedin})`,
    '',
    '## Projects',
    '',
    ...projects.map(p => `- [${p.data.title}](${url(projectHref('en', p.data.path))}): ${p.data.description}`),
    '',
    '## Writing',
    '',
    ...posts.map(p => `- [${p.data.title}](${url(writingHref(p.data.locale, p.data.slug))}): ${p.data.description}`),
    '',
    '## Résumé',
    '',
    `- [Résumé (PDF)](${url(site.resumePdf)})`,
    '',
    '## Optional',
    '',
    `- [Turkish version of this site](${url('/tr/')})`,
    `- [RSS feed](${url('/rss.xml')})`,
    ''
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

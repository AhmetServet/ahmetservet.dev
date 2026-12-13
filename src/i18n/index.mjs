import en from './en.json';
import tr from './tr.json';

export const copy = { en, tr };

export function rootFor(lang) {
  return lang === 'tr' ? '/tr/' : '/';
}

/** Prefixes a root-relative path with the locale segment (`/projects/x/` → `/tr/projects/x/`). */
export function localePath(lang, path) {
  return lang === 'tr' ? `/tr${path}` : path;
}

export function otherLang(lang) {
  return lang === 'en' ? 'tr' : 'en';
}

/** Fills `{name}` placeholders in a UI string. */
export function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
}

export function formatDate(lang, value) {
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(value));
}

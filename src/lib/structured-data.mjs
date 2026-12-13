import { site } from '../site.mjs';
import { copy, rootFor } from '../i18n/index.mjs';

const absolute = path => new URL(path, site.url).href;
const personId = `${site.url}/#person`;

export function personSchema(lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    url: absolute(rootFor(lang)),
    jobTitle: copy[lang].jobTitle,
    email: `mailto:${site.email}`,
    alumniOf: { '@type': 'CollegeOrUniversity', name: site.alumniOf },
    sameAs: [site.github, site.linkedin]
  };
}

const author = { '@type': 'Person', '@id': personId, name: site.name, url: site.url };

export function articleSchema(entry, path, image) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: entry.data.title,
    description: entry.data.description,
    datePublished: entry.data.publishedAt,
    dateModified: entry.data.updatedAt ?? entry.data.publishedAt,
    inLanguage: entry.data.locale,
    mainEntityOfPage: absolute(path),
    image: absolute(image),
    author
  };
}

export function projectSchema(entry, path, image) {
  const { title, description, locale, appStoreUrl, websiteUrl, repositoryUrl, applicationCategory } = entry.data;
  const base = { '@context': 'https://schema.org', name: title, description, inLanguage: locale, url: absolute(path), image: absolute(image), author };

  if (appStoreUrl || websiteUrl) {
    return {
      ...base,
      '@type': 'SoftwareApplication',
      operatingSystem: appStoreUrl ? 'iOS, iPadOS' : 'Web',
      applicationCategory: applicationCategory ?? 'UtilitiesApplication',
      installUrl: appStoreUrl ?? websiteUrl,
      sameAs: [appStoreUrl, websiteUrl].filter(Boolean),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    };
  }
  if (repositoryUrl) {
    return { ...base, '@type': 'SoftwareSourceCode', codeRepository: repositoryUrl };
  }
  return { ...base, '@type': 'CreativeWork' };
}

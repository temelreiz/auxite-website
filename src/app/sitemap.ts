import { MetadataRoute } from 'next';
import { listAllPostParams, BLOG_LOCALES, listAllSlugs } from '@/lib/blog';
import { indexablePaths, PILOT_LOCALE_LIST } from '@/lib/prices';

const primaryLocales = ['en', 'tr'];
const secondaryLocales = ['de', 'fr', 'ar', 'ru'];
const allLocales = [...primaryLocales, ...secondaryLocales];
const baseUrl = 'https://auxite.io';

// Pages with priority tiers
const highPriorityPages = [
  '',
  '/metals',
  '/metals/auxg',
  '/metals/auxs',
  '/metals/auxpt',
  '/metals/auxpd',
  '/precious-metals-basket',
];

const mediumPriorityPages = [
  '/how-it-works',
  '/yield',
  '/trust-center',
  '/vaults',
  '/fees',
  '/whitepaper',
  '/blog',
];

const lowPriorityPages = [
  '/trust-center/custody',
  '/trust-center/reserves',
  '/trust-center/risk',
  '/trust-center/legal',
  '/trust-center/faq',
  '/trust-center/on-chain-supply',
  '/faq',
  '/contact',
  '/roadmap',
  '/team',
  '/legal',
  '/legal/terms',
  '/legal/privacy',
  '/legal/risk',
];

const allPages = [...highPriorityPages, ...mediumPriorityPages, ...lowPriorityPages];

function getPagePriority(page: string, locale: string): number {
  const isPrimary = primaryLocales.includes(locale);
  if (highPriorityPages.includes(page)) return isPrimary ? 1.0 : 0.7;
  if (mediumPriorityPages.includes(page)) return isPrimary ? 0.8 : 0.5;
  return isPrimary ? 0.6 : 0.3;
}

function getChangeFrequency(page: string): 'daily' | 'weekly' | 'monthly' {
  if (page === '') return 'daily';
  if (highPriorityPages.includes(page)) return 'weekly';
  return 'monthly';
}

export default function sitemap(): MetadataRoute.Sitemap {
  const sitemapEntries: MetadataRoute.Sitemap = [];

  // Primary locales first, then secondary — Google crawls top-to-bottom
  for (const locale of [...primaryLocales, ...secondaryLocales]) {
    for (const page of allPages) {
      const url = `${baseUrl}/${locale}${page}`;

      const languages: Record<string, string> = {};
      for (const lang of allLocales) {
        languages[lang] = `${baseUrl}/${lang}${page}`;
      }
      languages['x-default'] = `${baseUrl}/en${page}`;

      sitemapEntries.push({
        url,
        lastModified: new Date(),
        changeFrequency: getChangeFrequency(page),
        priority: getPagePriority(page, locale),
        alternates: {
          languages,
        },
      });
    }
  }

  // Gram price pages: only the indexable pilot set (src/lib/prices.ts). The
  // rest render with noindex and stay out of the sitemap until the pilot
  // shows search demand.
  for (const path of indexablePaths()) {
    const languages: Record<string, string> = {};
    for (const l of PILOT_LOCALE_LIST) languages[l] = `${baseUrl}/${l}${path}`;
    languages['x-default'] = `${baseUrl}/en${path}`;
    for (const locale of PILOT_LOCALE_LIST) {
      sitemapEntries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: path === '/prices' ? 0.8 : 0.6,
        alternates: { languages },
      });
    }
  }

  // Blog posts — one sitemap entry per (slug, locale) pair that has an
  // MDX file. hreflang alternates only point at locales that actually
  // ship for that slug; we don't fabricate missing translations.
  const postParams = listAllPostParams();
  const slugLocales = new Map<string, Set<string>>();
  for (const { slug, locale } of postParams) {
    if (!slugLocales.has(slug)) slugLocales.set(slug, new Set());
    slugLocales.get(slug)!.add(locale);
  }
  for (const { slug, locale } of postParams) {
    const url = `${baseUrl}/${locale}/blog/${slug}`;
    const languages: Record<string, string> = {};
    for (const l of slugLocales.get(slug) ?? []) {
      languages[l] = `${baseUrl}/${l}/blog/${slug}`;
    }
    if (languages['en']) languages['x-default'] = languages['en'];
    sitemapEntries.push({
      url,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: primaryLocales.includes(locale) ? 0.7 : 0.5,
      alternates: { languages },
    });
  }

  return sitemapEntries;
}

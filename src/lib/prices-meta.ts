import type { Metadata } from 'next';
import { BASE_URL, alternates } from '@/lib/prices';

/** Metadata for a price page: self canonical, 6-locale hreflang, noindex outside the pilot. */
export function priceMetadata(opts: {
  locale: string;
  path: string;
  title: string;
  description: string;
  indexable: boolean;
}): Metadata {
  const url = `${BASE_URL}/${opts.locale}${opts.path}`;
  return {
    title: opts.title,
    description: opts.description.slice(0, 160),
    alternates: { canonical: url, languages: alternates(opts.path) },
    robots: opts.indexable ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { type: 'website', url, siteName: 'Auxite', title: opts.title, description: opts.description, locale: opts.locale, images: ['https://auxite.io/api/og'] },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description, images: ['https://auxite.io/api/og'] },
  };
}

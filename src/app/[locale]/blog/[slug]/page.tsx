// Blog post detail. Static-generated for every (slug, locale) pair that
// has an MDX file. JSON-LD Article schema + hreflang alternates so Google
// understands the multilingual structure.
//
// Body rendering: we use `marked` (server-side) to convert the MDX body
// to HTML. The blog only uses standard markdown (headings, paragraphs,
// lists, tables, links) — no JSX components — so we don't need the
// MDX compiler at all, and avoid next-mdx-remote/rsc which is archived
// and ships broken on Next 16.

import { notFound } from 'next/navigation';
import { marked } from 'marked';
import { Link, routing } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { Close } from '@/components/Page';
import s from '@/components/site.module.css';
import {
  getPost,
  listAllPostParams,
  type BlogLocale,
} from '@/lib/blog';

// GFM gives us tables (the post has a comparison table) + strikethrough
// + autolinks. `breaks: false` keeps standard paragraph behavior.
marked.setOptions({ gfm: true, breaks: false });

// Posts link to pages as /fees; without a language in front that is a 404.
const NO_LOCALE = new RegExp(`href="/(?!/|(?:${routing.locales.join('|')})(?:[/"#?]))(?![^"]*\\.[a-z0-9]+")`, 'g');
const renderBody = (body: string, locale: string) =>
  (marked.parse(body, { async: false }) as string)
    .replace(NO_LOCALE, `href="/${locale}/`)
    // A two-column fact table has no headings; drop the empty bar.
    .replace(/<thead>\s*<tr>\s*(?:<th>\s*<\/th>\s*)+<\/tr>\s*<\/thead>/g, '');

// "**Question?** Answer" paragraphs, the way posts write their questions.
const readFaq = (body: string) =>
  [...body.matchAll(/^\*\*([^*\n]+[?؟])\*\* (.+)$/gm)].map(([, question, answer]) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: answer.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, ''),
    },
  }));

const BASE_URL = 'https://auxite.io';

// One [slug] entry per (slug, locale) pair, so Next builds each translation
// as its own static page. Adding a new MDX file → new static page next build.
export async function generateStaticParams() {
  return listAllPostParams().map(({ slug, locale }) => ({ slug, locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getPost(slug, locale);
  if (!post) return { title: 'Not found' };

  const url = `${BASE_URL}/${locale}/blog/${slug}`;
  const ogImage = post.hero ? `${BASE_URL}${post.hero}` : `${BASE_URL}/api/og`;

  // Only emit hreflang for translations that actually exist — otherwise
  // Google will demote the page for "alternate URL not retrievable".
  const languages: Record<string, string> = {};
  for (const l of post.availableLocales) languages[l] = `${BASE_URL}/${l}/blog/${slug}`;
  if (post.availableLocales.includes('en' as BlogLocale)) {
    languages['x-default'] = `${BASE_URL}/en/blog/${slug}`;
  }

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags?.join(', '),
    authors: [{ name: post.author }],
    alternates: { canonical: url, languages },
    openGraph: {
      type: 'article',
      url,
      siteName: 'Auxite',
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [post.author],
      tags: post.tags,
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [ogImage],
      creator: '@AuxiteGlobal',
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = getPost(slug, locale);
  if (!post) notFound();

  const t = await getTranslations({ locale, namespace: 'blog' });
  const url = `${BASE_URL}/${locale}/blog/${slug}`;
  const ogImage = post.hero ? `${BASE_URL}${post.hero}` : `${BASE_URL}/api/og`;

  // Article schema gives Google a clean signal that this is editorial
  // content with publisher + author + dates. Pairs with the existing
  // Organization schema set on the root layout.
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: post.title,
    description: post.description,
    image: [ogImage],
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { '@type': 'Organization', name: 'Auxite', url: BASE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'Auxite',
      logo: { '@type': 'ImageObject', url: `${BASE_URL}/auxite-wallet-logo.png` },
    },
    inLanguage: locale,
  };
  const faq = readFaq(post.body);

  const minutes = (n: number) => new Intl.NumberFormat(`${locale}-u-nu-latn`, { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(n);
  const day = (d: string) => new Date(d).toLocaleDateString(`${locale}-u-nu-latn`, { year: 'numeric', month: 'long', day: 'numeric' });

  // Show language switcher when the post exists in more than one locale.
  const otherLocales = post.availableLocales.filter((l) => l !== post.locale);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {faq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq }),
          }}
        />
      )}

      <article className={`${s.head} ${s.wrap}`}>
        <header className={s.solo}>
          <Link className={s.back} href="/blog">{t('backToIndex')}</Link>
          <h1 style={{ fontSize: 'clamp(32px, 4vw, 50px)' }}>{post.title}</h1>
          <p className={s.lead}>{post.description}</p>
          <p className={s.meta}>
            <time dateTime={post.updated ?? post.date}>{day(post.updated ?? post.date)}</time>, {minutes(post.readingMinutes)}, {t('byAuthor', { author: post.author })}
          </p>
          {otherLocales.length > 0 && (
            <p className={s.meta}>
              {t('alsoAvailableIn')}{' '}
              {otherLocales.map((l) => (
                <Link key={l} href={`/blog/${slug}`} locale={l} style={{ color: 'var(--text-primary)', marginInlineStart: 10 }}>{l.toUpperCase()}</Link>
              ))}
            </p>
          )}
        </header>

        {post.hero && <img src={post.hero} alt={post.title} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 6, margin: '40px 0 0' }} />}

        {/* Rendered on the server from our own markdown files. Do not reuse
            this for user-submitted content without sanitizing. */}
        <div className={`blog-content ${s.solo}`} style={{ marginTop: 40 }} dangerouslySetInnerHTML={{ __html: renderBody(post.body, locale) }} />
      </article>

      <Close vault title={t('ctaTitle')} text={t('ctaDescription')} button={t('ctaButton')} />
    </>
  );
}

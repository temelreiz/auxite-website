// Blog index: posts available in the active locale, newest first.

import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { Head } from '@/components/Page';
import s from '@/components/site.module.css';
import { listPosts, BLOG_LOCALES } from '@/lib/blog';

const BASE_URL = 'https://auxite.io';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'blog' });

  // The layout template appends " | Auxite"; indexTitle is itself "Auxite", so
  // the old `${indexTitle} | Auxite` rendered "Auxite | Auxite | Auxite".
  const title = `${t('indexTitle')} ${t('indexTitleHighlight')}`;
  const description = t('indexDescription');
  const url = `${BASE_URL}/${locale}/blog`;

  // Languages map only covers the locales the blog actually supports.
  // For unsupported site locales the canonical falls back to English so
  // Google doesn't see soft 404s.
  const languages: Record<string, string> = {};
  for (const l of BLOG_LOCALES) languages[l] = `${BASE_URL}/${l}/blog`;
  languages['x-default'] = `${BASE_URL}/en/blog`;

  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: 'website',
      url,
      siteName: 'Auxite',
      title,
      description,
      images: ['https://auxite.io/api/og'],
    },
  };
}

export default async function BlogIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'blog' });
  const posts = listPosts(locale);

  const [first, ...rest] = posts;
  const minutes = (n: number) => new Intl.NumberFormat(`${locale}-u-nu-latn`, { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(n);
  const day = (d: string) => new Date(d).toLocaleDateString(`${locale}-u-nu-latn`, { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <>
      <Head title={`${t('indexTitle')} ${t('indexTitleHighlight')}`} lead={t('indexDescription')} />
      <div className={s.wrap} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}>
        {!first && <p className={s.lead}>{t('emptyTitle')}</p>}
        {first && (
          <Link className={s.lead1} href={`/blog/${first.slug}`}>
            {first.hero && <img src={first.hero} alt="" decoding="async" />}
            <div>
              <h2>{first.title}</h2>
              <p>{first.description}</p>
              <span className={s.when}><time dateTime={first.date}>{day(first.date)}</time>, {minutes(first.readingMinutes)}</span>
            </div>
          </Link>
        )}
        {rest.length > 0 && (
          <ul className={s.rows} style={{ marginTop: 56 }}>
            {rest.map((post) => (
              <li key={post.slug}>
                <Link className={s.post} href={`/blog/${post.slug}`}>
                  {post.hero && <img src={post.hero} alt="" loading="lazy" decoding="async" />}
                  <div>
                    <h2>{post.title}</h2>
                    <p>{post.description}</p>
                    <span className={s.when}><time dateTime={post.date}>{day(post.date)}</time>, {minutes(post.readingMinutes)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

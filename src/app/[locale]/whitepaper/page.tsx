import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Link } from '@/i18n/routing';
import { Band, Head } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('whitepaper', locale);
}

export default async function WhitepaperPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('whitepaper');
  const th = await getTranslations('home');
  const contents = [
    'executiveSummary', 'structuralInefficiencies', 'howItWorks', 'tokens', 'custody', 'pricing', 'risks', 'yield',
    'legal', 'regulatory', 'technology', 'cash', 'users', 'team', 'governance', 'status',
  ] as const;

  return (
    <>
      <Head title={`${t('title')} ${t('titleHighlight')}`} lead={t('subtitle')} meta={`8 ${t('pages')}, PDF, 134 KB`}>
        <div className={s.actions}>
          <a className={s.button} href="/documents/Auxite_Whitepaper_V3.2.pdf" target="_blank">{t('download')}</a>
          <Link className={s.link} href="/contact">{th('hero.ctaSecondary')}</Link>
        </div>
      </Head>
      <Band tone title={t('contents')}>
        <ol className={s.cols}>{contents.map((k) => <li key={k}>{t(`toc.${k}`)}</li>)}</ol>
        <p className={s.note}>{t('disclaimer')}</p>
      </Band>
    </>
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Head } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('risk', locale);
}

export default async function RiskPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('risk');
  const updated = new Intl.DateTimeFormat(`${locale}-u-nu-latn`, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date('2026-01-15'));

  return (
    <>
      <Head back={{ href: '/legal', label: t('backToLegal') }} title={t('title')} meta={`${t('lastUpdated')}: ${updated}`} />
      <div className={s.wrap} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}>
        <div className={`${s.solo} ${s.text}`}>
          <h2>{t('warningTitle')}</h2>
          <p>{t('warningContent')}</p>
          {([1, 2, 3, 4] as const).map((n) => (
            <div key={n}><h2 style={{ marginTop: 44 }}>{n}. {t(`section${n}Title`)}</h2><p>{t(`section${n}Content`)}</p></div>
          ))}
        </div>
      </div>
    </>
  );
}

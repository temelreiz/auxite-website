import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Head, Rows } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('legal', locale);
}

export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('legal');

  return (
    <>
      <Head title={t('title')} lead={t('subtitle')} />
      <div className={s.wrap} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}>
        <Rows items={(['terms', 'privacy', 'risk'] as const).map((k) => ({ title: t(`${k}Title`), text: t(`${k}Desc`), href: `/legal/${k}` }))} />
      </div>
    </>
  );
}

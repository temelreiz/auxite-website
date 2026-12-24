import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Band, Head } from '@/components/Page';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('staking', locale);
}

export default async function YieldPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('staking');

  return (
    <>
      <Head title={`${t('title')} ${t('titleHighlight')}`} lead={t('subtitle')} />
      <Band tone title={t('infoTitle')}><p>{t('subtitleDetail')}</p><p style={{ marginTop: 20 }}>{t('infoDesc')}</p></Band>
      <Band title="Aurum Ledger Limited"><p>{t('regulatoryNote')}</p></Band>
    </>
  );
}

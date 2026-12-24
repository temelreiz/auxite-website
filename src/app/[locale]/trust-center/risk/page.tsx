import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Link } from '@/i18n/routing';
import { Band, Head, Rows } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('riskFramework', locale);
}

export default async function RiskFrameworkPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('riskFramework');
  const th = await getTranslations('home');

  return (
    <>
      <Head back={{ href: '/trust-center', label: t('backToTrustCenter') }} title={`${t('title')} ${t('titleHighlight')}`} lead={t('subtitle')} />
      <div className={s.wrap} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}>
        <Rows items={(['marketRisk', 'counterpartyRisk', 'operationalRisk', 'liquidityRisk'] as const).map((k) => ({ title: t(`${k}Title`), text: t(`${k}Desc`) }))} />
      </div>
      <Band tone title={t('executionTitle')}><p>{t('executionDesc')}</p></Band>
      <div className={s.band}><div className={`${s.wrap} ${s.links}`}>
        <Link className={s.link} href="/trust-center/legal">{t('ctaSecondary')}</Link>
        <Link className={s.link} href="/contact">{th('hero.ctaSecondary')}</Link>
      </div></div>
    </>
  );
}

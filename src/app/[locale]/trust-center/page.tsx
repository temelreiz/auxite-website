import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Band, Close, Head, Rows } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('trustCenter', locale);
}

export default async function TrustCenterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('trustCenter');
  const th = await getTranslations('home');
  const pages = [
    { title: t('custodyArchitecture'), text: t('custodyArchitectureDesc'), href: '/trust-center/custody' },
    { title: t('reserveVerification'), text: t('reserveVerificationDesc'), href: '/trust-center/reserves' },
    { title: t('riskFramework'), text: t('riskFrameworkDesc'), href: '/trust-center/risk' },
    { title: t('legalStructure'), text: t('legalStructureDesc'), href: '/trust-center/legal' },
    { title: t('institutionalFaq'), text: t('institutionalFaqDesc'), href: '/trust-center/faq' },
  ];

  return (
    <>
      <Head title={`${t('title')} ${t('titleHighlight')}`} lead={th('custody.bullet2')} />
      <div className={s.wrap} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}><Rows items={pages} /></div>
      <Band tone title={t('safeguardsTitle')}>
        <ul className={s.cols}>
          {(['safeguard1', 'safeguard2', 'safeguard3', 'safeguard4'] as const).map((k) => <li key={k}>{t(k)}</li>)}
        </ul>
      </Band>
      <Close title={t('notBankTitle')} text={t('notBankDesc')} button={th('hero.ctaSecondary')} href="/contact" />
    </>
  );
}

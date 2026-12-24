import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Link } from '@/i18n/routing';
import { Head, Rows } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('legalStructure', locale);
}

export default async function LegalStructurePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('legalStructure');
  const th = await getTranslations('home');

  return (
    <>
      <Head back={{ href: '/trust-center', label: t('backToTrustCenter') }} title={`${t('title')} ${t('titleHighlight')}`} lead={t('subtitle')} />
      <div className={s.wrap} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}>
        <Rows items={(['offBalance', 'segregated', 'ringFencing', 'legalSeparation'] as const).map((k) => ({ title: t(`${k}Title`), text: t(`${k}Desc`) }))} />
        <div className={s.links} style={{ marginTop: 32 }}>
          <Link className={s.link} href="/trust-center/risk">{t('ctaSecondary')}</Link>
          <Link className={s.link} href="/contact">{th('hero.ctaSecondary')}</Link>
        </div>
      </div>
    </>
  );
}

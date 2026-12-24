import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Link } from '@/i18n/routing';
import { Faq, Head } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('institutionalFaq', locale);
}

export default async function InstitutionalFaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('institutionalFaq');
  const th = await getTranslations('home');

  return (
    <>
      <Head back={{ href: '/trust-center', label: t('backToTrustCenter') }} title={`${t('title')} ${t('titleHighlight')}`} lead={t('subtitle')} />
      <div className={s.wrap} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}>
        <div className={s.solo}>
          <Faq items={([1, 2, 3, 4, 5, 6, 7, 8] as const).map((n) => ({ q: t(`q${n}`), a: t(`a${n}`) }))} />
          <p style={{ marginTop: 32 }}><Link className={s.link} href="/contact">{th('hero.ctaSecondary')}</Link></p>
        </div>
      </div>
    </>
  );
}

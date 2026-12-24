import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Band, Close, Faq, Head } from '@/components/Page';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('faq', locale);
}

export default async function FAQPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('faq');
  const groups = [
    { title: t('generalTitle'), ids: [1, 2, 3] as const },
    { title: t('tradingTitle'), ids: [4, 5, 6] as const },
    { title: t('securityTitle'), ids: [7, 8, 9] as const },
  ];

  return (
    <>
      <Head title={`${t('title')} ${t('titleHighlight')}`} lead={t('subtitle')} />
      {groups.map((g, i) => (
        <Band key={g.title} tone={i % 2 === 0} title={g.title}>
          <Faq items={g.ids.map((n) => ({ q: t(`q${n}`), a: t(`a${n}`) }))} />
        </Band>
      ))}
      <Close title={t('contactTitle')} text={t('contactDesc')} button={t('contactCta')} href="/contact" />
    </>
  );
}

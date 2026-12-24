import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Link } from '@/i18n/routing';
import { Band, Head, Rows } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('vaults', locale);
}

export default async function VaultsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('vaults');
  const th = await getTranslations('home');

  return (
    <>
      <Head title={`${t('title')} ${t('titleHighlight')}`} lead={th('custody.bullet2')} />
      <Band tone title={t('securityTitle')} action={<Link className={`${s.link} ${s.more}`} href="/trust-center">{t('cta')}</Link>}>
        <Rows items={([1, 2, 3] as const).map((n) => ({ title: t(`security${n}Title`), text: t(`security${n}Desc`) }))} />
      </Band>
    </>
  );
}

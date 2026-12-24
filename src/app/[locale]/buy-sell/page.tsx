import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Link } from '@/i18n/routing';
import RiskNotice from '@/components/RiskNotice';
import { Head } from '@/components/Page';
import s from '@/components/site.module.css';
import { VAULT_URL } from '@/lib/prices';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('buySell', locale);
}

export default async function BuySellPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('buySell');
  const tp = await getTranslations('prices');

  return (
    <>
      <Head title={`${t('title')} ${t('titleHighlight')}`} lead={t('walletDesc')}>
        <div className={s.actions}>
          <a className={s.button} href={VAULT_URL}>{t('openWallet')}</a>
          <Link className={s.link} href="/fees">{tp('feesLink')}</Link>
        </div>
        <RiskNotice align="left" />
      </Head>
    </>
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import RiskNotice from '@/components/RiskNotice';
import { Band, Head, Rows } from '@/components/Page';
import s from '@/components/site.module.css';
import { VAULT_URL, formatMoney, getPrices } from '@/lib/prices';

export const revalidate = 300;

const BASE_URL = 'https://auxite.io';
const LOCALES = ['en', 'tr', 'de', 'fr', 'ar', 'ru'] as const;

// One token is one gram of metal (see messages metalDetail.weightValue).
const metalData: Record<string, {
  symbol: string;
  nameKey: 'gold' | 'silver' | 'platinum' | 'palladium';
  icon: string;
  color: string;
  network: string;
}> = {
  auxg: { symbol: 'AUXG', nameKey: 'gold', icon: '/auxg_icon.png', color: 'var(--metal-gold)', network: 'Base, BNB Chain, Ethereum' },
  auxs: { symbol: 'AUXS', nameKey: 'silver', icon: '/auxs_icon.png', color: 'var(--metal-silver)', network: 'Base, BNB Chain, Ethereum' },
  auxpt: { symbol: 'AUXPT', nameKey: 'platinum', icon: '/auxpt_icon.png', color: 'var(--metal-platinum)', network: 'Base, BNB Chain, Ethereum' },
  auxpd: { symbol: 'AUXPD', nameKey: 'palladium', icon: '/auxpd_icon.png', color: 'var(--metal-palladium)', network: 'Base, BNB Chain, Ethereum' },
};

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string; metal: string }> },
): Promise<Metadata> {
  const { locale, metal } = await params;
  const slug = metal.toLowerCase();
  const data = metalData[slug];
  if (!data) return {};

  const t = await getTranslations({ locale, namespace: 'metalDetail' });
  const tm = await getTranslations({ locale, namespace: 'metals' });
  const vars = { metal: tm(data.nameKey), symbol: data.symbol };
  const title = t('metaTitle', vars);
  const description = t('metaDescription', vars);

  const path = `metals/${slug}`;
  const url = `${BASE_URL}/${locale}/${path}`;
  const languages: Record<string, string> = Object.fromEntries(
    LOCALES.map((l) => [l, `${BASE_URL}/${l}/${path}`]),
  );
  languages['x-default'] = `${BASE_URL}/en/${path}`;

  return pageMetadata('metals', locale, {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: { type: 'website', url, siteName: 'Auxite', title, description, locale, images: ['https://auxite.io/api/og'] },
    twitter: { card: 'summary_large_image', title, description, images: ['https://auxite.io/api/og'] },
  });
}

export default async function MetalDetailPage({ params }: { params: Promise<{ locale: string; metal: string }> }) {
  const { locale, metal } = await params;
  setRequestLocale(locale);
  const data = metalData[metal.toLowerCase()];
  if (!data) notFound();

  const t = await getTranslations('metalDetail');
  const tm = await getTranslations('metals');
  const tp = await getTranslations('prices');
  const prices = await getPrices();
  const name = tm(data.nameKey);
  const usd = (v: number | null | undefined) => formatMoney(v ?? null, 'usd', locale) ?? '–';
  const quote = prices?.metals[data.nameKey];

  return (
    <>
      <Head
        back={{ href: '/metals', label: t('backToMetals') }}
        title={<><Image src={data.icon} alt="" width={64} height={64} style={{ display: 'block', marginBottom: 20 }} />{name}</>}
        lead={t('aboutContent', { symbol: data.symbol, metal: name })}
        aside={
          <>
            <dl className={s.facts2}>
              <div><dt>{tp('auxiteBuy')}, {tp('perGramIn')}</dt><dd>{usd(quote?.buyUsdPerGram)}</dd></div>
              <div><dt>{tp('auxiteSell')}, {tp('perGramIn')}</dt><dd>{usd(quote?.sellUsdPerGram)}</dd></div>
              <div><dt>{t('unit')}</dt><dd>{t('weightValue')}</dd></div>
              <div><dt>{t('network')}</dt><dd>{data.network}</dd></div>
            </dl>
            <p className={s.note}>{tp('spreadNote')} <Link href={`/prices/${data.nameKey}`} style={{ color: 'var(--text-primary)' }}>{tp('allPrices')}</Link></p>
          </>
        }
      >
        <div className={s.actions}><a className={s.button} href={VAULT_URL}>{t('trade')} {data.symbol}</a></div>
        <RiskNotice align="left" />
      </Head>
      <Band title={t('featuresTitle')}>
        <Rows items={([1, 2, 3, 4] as const).map((n) => ({ title: t(`feature${n}Title`), text: t(`feature${n}Desc`) }))} />
      </Band>
    </>
  );
}

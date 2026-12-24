import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { Band, Close, Head } from '@/components/Page';
import s from '@/components/site.module.css';
import { METALS, METAL_KEYS, formatMoney, getPrices } from '@/lib/prices';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('metals', locale);
}

export default async function MetalsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('metals');
  const tp = await getTranslations('prices');
  const prices = await getPrices();

  return (
    <>
      <Head title={`${t('title')} ${t('titleHighlight')}`} lead={t('subtitle')}>
        <div className={s.actions}><Link className={s.link} href="/prices">{tp('allPrices')}</Link></div>
      </Head>
      <div className={s.wrap} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}>
        <ul className={s.rows}>
          {METAL_KEYS.map((m) => {
            const buy = formatMoney(prices?.metals[m]?.buyUsdPerGram ?? null, 'usd', locale);
            return (
              <li key={m}>
                <Link className={s.metalRow} href={`/metals/${METALS[m].token}`}>
                  <Image src={METALS[m].icon} alt="" width={56} height={56} />
                  <div><h2>{t(m)}</h2><p>{t(`${m}Desc`)}</p></div>
                  {buy && <div className={s.price}>{buy}<small>{tp('perGramIn')}</small></div>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <Band tone title={t('infoTitle')}><p>{t('infoDesc')}</p></Band>
      <Close vault title={tp('ctaTitle')} button={t('cta')} />
    </>
  );
}

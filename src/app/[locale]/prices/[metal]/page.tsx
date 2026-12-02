import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import type { Metadata } from 'next';
import {
  CURRENCIES, METALS, METAL_KEYS, convert, formatMoney, formatUtc, getHistory, getPrices, isIndexable, isMetal, vaultCta, type MetalKey,
} from '@/lib/prices';
import { priceMetadata } from '@/lib/prices-meta';
import { Breadcrumbs, Card, Cta, DataTable, LinkList, PageShell, Sparkline, Stat } from '@/components/prices/PriceBlocks';

export const revalidate = 300;

type Params = { locale: string; metal: string };

async function resolve(params: Promise<Params>) {
  const { locale, metal } = await params;
  if (!isMetal(metal)) notFound();
  return { locale, metal: metal as MetalKey };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, metal } = await resolve(params);
  const t = await getTranslations({ locale, namespace: 'prices' });
  const vars = { priceOf: t(`metal.${metal}`) };
  return priceMetadata({
    locale,
    path: `/prices/${metal}`,
    title: t('metalMetaTitle', vars),
    description: t('metalMetaDescription', vars),
    indexable: isIndexable(locale, metal),
  });
}

export default async function MetalPricePage({ params }: { params: Promise<Params> }) {
  const { locale, metal } = await resolve(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'prices' });
  const [prices, history] = await Promise.all([getPrices(), getHistory(metal, 30)]);
  const q = prices?.metals[metal];
  const usd = (v: number | null | undefined) => formatMoney(convert(v, 'usd', prices), 'usd', locale) ?? t('unavailable');
  const histVals = (history?.points ?? []).map((p) => p.spotUsdPerGram);

  return (
    <PageShell>
      <Breadcrumbs
        locale={locale}
        items={[
          { label: t('breadcrumbPrices'), href: '/prices' },
          { label: t(`metal.${metal}`), href: `/prices/${metal}` },
        ]}
      />

      <div style={{ marginBottom: 28 }}>
        <span className="badge badge-gold" style={{ display: 'inline-flex' }}>{t('badge')}</span>
        <h1 style={{ fontFamily: "'Inter', sans-serif", fontSize: 36, fontWeight: 700, color: 'var(--text-primary)', margin: '16px 0 12px', lineHeight: 1.15 }}>
          {t('metalTitle', { priceOf: t(`metal.${metal}`) })}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, lineHeight: 1.7, margin: '0 0 6px' }}>{t('metalSubtitle')}</p>
        {prices?.spotAsOf ? (
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>{t('updated', { time: formatUtc(prices.spotAsOf, locale) })}</p>
        ) : null}
      </div>

      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
        <Stat label={t('spot')} value={usd(q?.spotUsdPerGram)} />
        <Stat label={t('auxiteBuy')} value={usd(q?.buyUsdPerGram)} />
        <Stat label={t('auxiteSell')} value={usd(q?.sellUsdPerGram)} />
      </div>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 24px' }}>{t('spreadNote')}</p>

      <Card title={t('otherCurrencies')}>
        <DataTable
          head={['', t('weights.g1'), t('weights.oz'), t('weights.kg')]}
          rows={CURRENCIES.map((c) => {
            const g = convert(q?.spotUsdPerGram, c, prices);
            const f = (grams: number) => (g !== null ? formatMoney(g * grams, c, locale)! : '—');
            return [
              <Link key={c} href={`/prices/${metal}/${c}`} style={{ color: 'var(--aux-gold, #C6A15B)' }}>{`${t(`currency.${c}.name`)} (${c.toUpperCase()})`}</Link>,
              f(1),
              f(31.1035),
              f(1000),
            ];
          })}
        />
      </Card>

      {histVals.length >= 7 && (
        <Card title={t('historyTitle')}>
          <Sparkline values={histVals} label={t('historyTitle')} />
          <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <Stat label={t('high')} value={usd(history?.high)} />
            <Stat label={t('low')} value={usd(history?.low)} />
            <Stat label={t('average')} value={usd(history?.average)} />
          </div>
        </Card>
      )}

      <Cta title={t('ctaTitle')} body={t('ctaBody')} button={t('ctaButton')} href={vaultCta(metal)} />

      <LinkList
        title={t('allPrices')}
        links={[
          ...METAL_KEYS.filter((m) => m !== metal).map((m) => ({ label: t(`metal.${m}`), href: `/prices/${m}` })),
          { label: METALS[metal].symbol, href: `/metals/${METALS[metal].token}` },
        ]}
      />

      <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{t('disclaimer')}</p>
    </PageShell>
  );
}

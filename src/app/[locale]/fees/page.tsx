import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import type { Metadata } from 'next';
import { METAL_KEYS, formatUtc, getPrices, VAULT_URL, type MetalKey, type PublicPrices } from '@/lib/prices';
import { priceMetadata } from '@/lib/prices-meta';
import { Breadcrumbs, Card, Cta, DataTable, PageShell } from '@/components/prices/PriceBlocks';

// What it costs to buy and sell metal on Auxite, computed from the live
// buy/sell prices the wallet publishes (same feed as the gram-price pages) and
// the standard-account trading fee. No hard-coded spread: when the engine
// widens or narrows it, this page follows within five minutes.

export const revalidate = 300;

/** Trading fee on the standard (Regular) account, charged on each buy and each sell. */
const TRADING_FEE = 0.0035;
const EXAMPLES = [1000, 10000];

type Costs = { buySpread: number; sellSpread: number; roundTrip: number };

function costs(prices: PublicPrices | null, metal: MetalKey): Costs | null {
  const m = prices?.metals[metal] as { spotUsdPerGram?: number | null; buyUsdPerGram?: number | null; sellUsdPerGram?: number | null } | undefined;
  const spot = m?.spotUsdPerGram, buy = m?.buyUsdPerGram, sell = m?.sellUsdPerGram;
  if (!spot || !buy || !sell || buy <= sell) return null;
  const back = (1 - TRADING_FEE) ** 2 * (sell / buy);
  return { buySpread: buy / spot - 1, sellSpread: 1 - sell / spot, roundTrip: 1 - back };
}

const pct = (v: number, locale: string) =>
  new Intl.NumberFormat(locale === 'ar' ? 'ar-u-nu-latn' : locale, { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
const usd = (v: number, locale: string) =>
  new Intl.NumberFormat(locale === 'ar' ? 'ar-u-nu-latn' : locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(v);

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'fees' });
  return priceMetadata({ locale, path: '/fees', title: t('metaTitle'), description: t('metaDescription'), indexable: true });
}

export default async function FeesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'fees' });
  const tp = await getTranslations({ locale, namespace: 'prices' });
  const prices = await getPrices();
  const rows = METAL_KEYS.map((m) => ({ m, c: costs(prices, m) }));
  const gold = rows[0].c;

  return (
    <PageShell>
      <Breadcrumbs locale={locale} items={[{ label: t('breadcrumb'), href: '/fees' }]} />

      <div style={{ marginBottom: 28 }}>
        <span className="badge badge-gold" style={{ display: 'inline-flex' }}>{t('badge')}</span>
        <h1 style={{ fontFamily: "'Inter', sans-serif", fontSize: 40, fontWeight: 700, color: 'var(--text-primary)', margin: '16px 0 12px', lineHeight: 1.15 }}>
          {t('title')}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, lineHeight: 1.7, margin: '0 0 6px' }}>{t('subtitle')}</p>
        {prices?.spotAsOf ? (
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>{t('updated', { time: formatUtc(prices.spotAsOf, locale) })}</p>
        ) : null}
      </div>

      <Card title={t('whatYouPayTitle')}>
        <DataTable
          head={[t('colItem'), t('colCost')]}
          rows={[
            [t('itemSpread'), t('itemSpreadValue')],
            [t('itemTradingFee'), t('itemTradingFeeValue', { fee: pct(TRADING_FEE, locale) })],
            [t('itemStorage'), t('itemStorageValue')],
            [t('itemAccount'), t('itemAccountValue')],
          ]}
        />
      </Card>

      <Card title={t('liveTitle')}>
        <DataTable
          head={[t('colMetal'), t('colBuySpread'), t('colSellSpread'), t('colRoundTrip')]}
          rows={rows.map(({ m, c }) => [
            <Link key={m} href={`/prices/${m}`} style={{ color: 'var(--aux-gold, #C6A15B)' }}>{tp(`metal.${m}`)}</Link>,
            c ? pct(c.buySpread, locale) : '—',
            c ? pct(c.sellSpread, locale) : '—',
            c ? pct(c.roundTrip, locale) : '—',
          ])}
        />
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '12px 0 0', lineHeight: 1.6 }}>{t('liveNote')}</p>
      </Card>

      {gold ? (
        <Card title={t('exampleTitle')}>
          <DataTable
            head={[t('colAmount'), t('colBack'), t('colCostUsd')]}
            rows={EXAMPLES.map((a) => [usd(a, locale), usd(a * (1 - gold.roundTrip), locale), usd(a * gold.roundTrip, locale)])}
          />
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '12px 0 0', lineHeight: 1.6 }}>{t('exampleNote')}</p>
        </Card>
      ) : null}

      <Card title={t('holdTitle')}>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, margin: 0 }}>{t('holdBody')}</p>
      </Card>

      <Card title={t('notIncludedTitle')}>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, margin: 0 }}>{t('notIncludedBody')}</p>
      </Card>

      <Cta
        title={t('ctaTitle')}
        body={t('ctaBody')}
        button={t('ctaButton')}
        href={`${VAULT_URL}/?utm_source=seo&utm_medium=organic&utm_campaign=fees&utm_content=fees`}
      />

      <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{t('disclaimer')}</p>
    </PageShell>
  );
}

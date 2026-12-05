import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  CURRENCIES, KARATS, METAL_KEYS, WEIGHTS, convert, formatMoney, formatNumber, formatUtc, getHistory, getPrices,
  isCurrency, isIndexable, isMetal, rateSource, vaultCta, type CurrencyKey, type MetalKey,
} from '@/lib/prices';
import { priceMetadata } from '@/lib/prices-meta';
import { Breadcrumbs, Card, Cta, DataTable, LinkList, PageShell, Sparkline, Stat } from '@/components/prices/PriceBlocks';

export const revalidate = 300;

type Params = { locale: string; metal: string; currency: string };

async function resolve(params: Promise<Params>) {
  const { locale, metal, currency } = await params;
  if (!isMetal(metal) || !isCurrency(currency)) notFound();
  return { locale, metal: metal as MetalKey, currency: currency as CurrencyKey };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, metal, currency } = await resolve(params);
  const t = await getTranslations({ locale, namespace: 'prices' });
  const prices = await getPrices();
  const vars = { priceOf: t(`metal.${metal}`), currencyIn: t(`currency.${currency}.in`), code: currency.toUpperCase() };
  const price = formatMoney(convert(prices?.metals[metal].spotUsdPerGram, currency, prices), currency, locale);
  const local = `local.${metal}_${currency}`;
  return priceMetadata({
    locale,
    path: `/prices/${metal}/${currency}`,
    title: t.has(`${local}.metaTitle`) ? t(`${local}.metaTitle`) : t('spokeMetaTitle', vars),
    description: t('spokeMetaDescription', { ...vars, price: price ?? '—' }),
    indexable: isIndexable(locale, metal, currency),
  });
}

export default async function MetalCurrencyPricePage({ params }: { params: Promise<Params> }) {
  const { locale, metal, currency } = await resolve(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'prices' });
  const [prices, history] = await Promise.all([getPrices(), getHistory(metal, 30)]);
  const q = prices?.metals[metal];
  const code = currency.toUpperCase();
  const vars = { priceOf: t(`metal.${metal}`), currencyIn: t(`currency.${currency}.in`), code };
  const money = (usd: number | null | undefined) => formatMoney(convert(usd, currency, prices), currency, locale) ?? t('unavailable');

  const spotLocal = convert(q?.spotUsdPerGram, currency, prices);
  const src = rateSource(currency);
  const rate = prices?.fx.perUsd[code];
  const rateDate = prices?.fx.asOf[code] ?? '';
  const rateText =
    src === 'usd' ? t('rateUsd')
      : src === 'peg' ? t('ratePeg', { rate: rate ? formatNumber(rate, locale) : '—' })
        : src === 'cbr' ? t('rateCbr', { date: rateDate })
          : t('rateEcb', { date: rateDate });

  const histVals = (history?.points ?? []).map((p) => convert(p.spotUsdPerGram, currency, prices)).filter((v): v is number => v !== null);
  const toLocal = (usd: number | null | undefined) => formatMoney(convert(usd, currency, prices), currency, locale) ?? '—';

  return (
    <PageShell>
      <Breadcrumbs
        locale={locale}
        items={[
          { label: t('breadcrumbPrices'), href: '/prices' },
          { label: t(`metal.${metal}`), href: `/prices/${metal}` },
          { label: t(`currency.${currency}.name`), href: `/prices/${metal}/${currency}` },
        ]}
      />

      <div style={{ marginBottom: 28 }}>
        <span className="badge badge-gold" style={{ marginBottom: 16, display: 'inline-flex' }}>{t('badge')}</span>
        <h1 style={{ fontFamily: "'Inter', sans-serif", fontSize: 36, fontWeight: 700, color: 'var(--text-primary)', margin: '12px 0 12px', lineHeight: 1.15 }}>
          {t.has(`local.${metal}_${currency}.title`) ? t(`local.${metal}_${currency}.title`) : t('spokeTitle', vars)}
        </h1>
        <p className="font-mono text-gold-gradient" style={{ fontSize: 40, fontWeight: 700, margin: '0 0 6px' }}>
          {spotLocal !== null ? formatMoney(spotLocal, currency, locale) : t('unavailable')}
        </p>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
          {t('spot')}
          {prices?.spotAsOf ? ` · ${t('updated', { time: formatUtc(prices.spotAsOf, locale) })}` : ''}
        </p>
      </div>

      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
        <Stat label={t('spot')} value={money(q?.spotUsdPerGram)} />
        <Stat label={t('auxiteBuy')} value={money(q?.buyUsdPerGram)} />
        <Stat label={t('auxiteSell')} value={money(q?.sellUsdPerGram)} />
      </div>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 24px' }}>{t('spreadNote')}</p>

      <Card title={t('weightTitle')}>
        <DataTable
          head={[t('colWeight'), t('colPrice')]}
          rows={WEIGHTS.map((w) => [t(`weights.${w.key}`), spotLocal !== null ? formatMoney(spotLocal * w.grams, currency, locale)! : '—'])}
        />
      </Card>

      {metal === 'gold' && (
        <Card title={t('karatTitle')}>
          <DataTable
            head={[t('colKarat'), t('colPurity'), t('colPrice')]}
            rows={KARATS.map((k) => [
              t('karat', { k: k.karat }),
              formatNumber(k.purity, locale),
              spotLocal !== null ? formatMoney(spotLocal * k.purity, currency, locale)! : '—',
            ])}
          />
        </Card>
      )}

      <Card title={t('historyTitle')}>
        {histVals.length >= 7 ? (
          <>
            <Sparkline values={histVals} label={t('historyTitle')} />
            <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              <Stat label={t('high')} value={toLocal(history?.high)} />
              <Stat label={t('low')} value={toLocal(history?.low)} />
              <Stat label={t('average')} value={toLocal(history?.average)} />
            </div>
          </>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: 0 }}>{t('collecting')}</p>
        )}
      </Card>

      <Card title={t('rateTitle')}>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>{rateText}</p>
      </Card>

      <Cta title={t('ctaTitle')} body={t('ctaBody')} button={t('ctaButton')} href={vaultCta(metal, currency)} />

      <LinkList
        title={t('otherCurrencies')}
        links={CURRENCIES.filter((c) => c !== currency).map((c) => ({ label: `${t(`currency.${c}.name`)} (${c.toUpperCase()})`, href: `/prices/${metal}/${c}` }))}
      />
      <LinkList
        title={t('otherMetals', vars)}
        links={[
          ...METAL_KEYS.filter((m) => m !== metal).map((m) => ({ label: t(`metal.${m}`), href: `/prices/${m}/${currency}` })),
          { label: t('allPrices'), href: '/prices' },
        ]}
      />

      <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{t('disclaimer')}</p>
    </PageShell>
  );
}

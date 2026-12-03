import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import type { Metadata } from 'next';
import { CURRENCIES, METAL_KEYS, convert, formatMoney, formatUtc, getPrices, isIndexable, VAULT_URL } from '@/lib/prices';
import { priceMetadata } from '@/lib/prices-meta';
import { Breadcrumbs, Card, Cta, DataTable, PageShell } from '@/components/prices/PriceBlocks';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'prices' });
  return priceMetadata({
    locale,
    path: '/prices',
    title: t('hubMetaTitle'),
    description: t('hubMetaDescription'),
    indexable: isIndexable(locale),
  });
}

export default async function PricesHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'prices' });
  const prices = await getPrices();

  return (
    <PageShell>
      <Breadcrumbs locale={locale} items={[{ label: t('breadcrumbPrices'), href: '/prices' }]} />

      <div style={{ marginBottom: 28 }}>
        <span className="badge badge-gold" style={{ display: 'inline-flex' }}>{t('badge')}</span>
        <h1 style={{ fontFamily: "'Inter', sans-serif", fontSize: 40, fontWeight: 700, color: 'var(--text-primary)', margin: '16px 0 12px', lineHeight: 1.15 }}>
          {t('hubTitle')}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, lineHeight: 1.7, margin: '0 0 6px' }}>{t('hubSubtitle')}</p>
        {prices?.spotAsOf ? (
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>{t('updated', { time: formatUtc(prices.spotAsOf, locale) })}</p>
        ) : null}
      </div>

      <Card title={t('spot')}>
        <DataTable
          head={[t('colMetal'), ...CURRENCIES.map((c) => c.toUpperCase())]}
          rows={METAL_KEYS.map((m) => [
            <Link key={m} href={`/prices/${m}`} style={{ color: 'var(--aux-gold, #C6A15B)' }}>{t(`metal.${m}`)}</Link>,
            ...CURRENCIES.map((c) => {
              const v = formatMoney(convert(prices?.metals[m].spotUsdPerGram, c, prices), c, locale);
              return v ? <Link key={c} href={`/prices/${m}/${c}`} style={{ color: 'var(--text-primary)' }}>{v}</Link> : '—';
            }),
          ])}
        />
      </Card>

      <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 24px' }}>
        {t('spreadNote')}{' '}
        <Link href="/fees" style={{ color: 'var(--aux-gold, #C6A15B)' }}>{t('feesLink')}</Link>
      </p>

      <Cta
        title={t('ctaTitle')}
        body={t('ctaBody')}
        button={t('ctaButton')}
        href={`${VAULT_URL}/?utm_source=seo&utm_medium=organic&utm_campaign=gram-price&utm_content=hub`}
      />

      <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{t('disclaimer')}</p>
    </PageShell>
  );
}

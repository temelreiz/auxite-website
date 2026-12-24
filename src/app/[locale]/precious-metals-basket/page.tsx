// /precious-metals-basket — why hold gold, silver, platinum and palladium
// together, with the basket valued live at spot.
//
// Landing page for the Google Search "precious metals basket" campaign. Google
// does not allow ads (or their destinations) to promote buying or trading
// crypto without certification, so this page talks about metals only: no
// token names, no exchange links, no crypto vocabulary. The call to action is
// opening an Auxite account.

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import BasketCta from '@/components/BasketCta';
import RiskNotice from '@/components/RiskNotice';
import { Band, Head, Rows } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('basket', locale);
}

type Metal = 'gold' | 'silver' | 'platinum' | 'palladium';
const METALS: Metal[] = ['gold', 'silver', 'platinum', 'palladium'];

type Row = { gramsPerUnit: number; spotUSDPerGram: number; valueUSD: number; weightPct: number };

/** Fixed grams per basket valued at live spot (the same feed the app uses). */
async function getBasket(): Promise<{ rows: Record<Metal, Row>; total: number; at: number } | null> {
  try {
    const r = await fetch('https://vault.auxite.io/api/auxr/price', { next: { revalidate: 300 } });
    const j = await r.json();
    const rows = j?.components as Record<Metal, Row> | undefined;
    if (!rows || METALS.some((m) => !rows[m])) return null;
    const total = METALS.reduce((s, m) => s + Number(rows[m].valueUSD || 0), 0);
    return { rows, total, at: Number(j.timestamp) || Date.now() };
  } catch {
    return null;
  }
}

const usd = (n: number, d = 2) => `$${n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}`;

export default async function BasketPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('basket');
  const basket = await getBasket();

  return (
    <>
      <Head
        title={`${t('title')} ${t('titleHighlight')}`}
        lead={t('subtitle')}
        aside={basket ? (
          <>
            <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>{t('liveTitle')}</h2>
            <p style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 500, letterSpacing: '-0.03em', margin: '6px 0 0', fontVariantNumeric: 'tabular-nums' }}>{usd(basket.total)}</p>
            <p className={s.note} style={{ margin: '0 0 28px' }}>{t('perBasket')}</p>
            <div className={s.tableWrap}>
              <table>
                <thead><tr><th scope="col">{t('colMetal')}</th><th scope="col">{t('colGrams')}</th><th scope="col">{t('colValue')}</th><th scope="col">{t('colWeight')}</th></tr></thead>
                <tbody>
                  {METALS.map((m) => {
                    const r = basket.rows[m];
                    return (
                      <tr key={m}>
                        <td style={{ textAlign: 'start', paddingBlock: 14, color: 'var(--text-primary)', fontSize: 17 }}>{t(`metal_${m}`)}</td>
                        <td style={{ fontSize: 16, paddingInlineStart: 12 }}>{r.gramsPerUnit.toFixed(4)} g</td>
                        <td style={{ fontSize: 16, paddingInlineStart: 12 }}>{usd(r.valueUSD)}</td>
                        <td style={{ fontSize: 16, paddingInlineStart: 12 }}>{r.weightPct.toFixed(1)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className={s.note}>{t('liveNote')}</p>
          </>
        ) : <p className={s.note}>{t('liveUnavailable')}</p>}
      >
        <div className={s.actions}><BasketCta label={t('cta')} /></div>
        <RiskNotice align="left" />
      </Head>
      <Band title={t('whyTitle')}>
        <Rows items={METALS.map((m) => ({ title: t(`why_${m}_title`), text: t(`why_${m}`) }))} />
      </Band>
      <Band tone title={t('changesTitle')}><Rows items={[t('changes1'), t('changes2'), t('changes3')].map((title) => ({ title }))} /></Band>
      <Band title={t('limitsTitle')}><Rows items={[t('limits1'), t('limits2')].map((title) => ({ title }))} /></Band>
      <div className={`${s.band} ${s.close}`}>
        <div className={s.wrap}>
          <div><h2>{t('ctaTitle')}</h2><p>{t('ctaDesc')}</p></div>
          <BasketCta label={t('cta')} />
          <RiskNotice align="left" />
        </div>
      </div>
    </>
  );
}

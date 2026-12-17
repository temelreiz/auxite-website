import { Link } from '@/i18n/routing';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Image from 'next/image';
import { pageMetadata } from '@/i18n/metadata';
import { getReserveSnapshot, RESERVES_FEED_URL } from '@/lib/reserves';
import type { Metadata } from 'next';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('reserveVerification', locale);
}

function getCoverageStatus(ratio: number | null, t: any) {
  if (ratio === null) {
    return { class: 'coverage-initializing', badge: 'badge-info', text: t('statusUnavailable'), message: t('messageUnavailable') };
  }
  if (ratio >= 1.00) {
    return { class: 'coverage-success', badge: 'badge-success', text: t('statusFullyBacked'), message: t('messageFullyBacked') };
  }
  if (ratio >= 0.995) {
    return { class: 'coverage-warning', badge: 'badge-warning', text: t('statusSettlementPending'), message: t('messageSettlementPending') };
  }
  return { class: 'coverage-danger', badge: 'badge-danger', text: t('statusCoverageAlert'), message: t('messageCoverageAlert') };
}

export default async function ReserveVerificationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('reserveVerification');

  const snapshot = await getReserveSnapshot();
  const grams = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  // Floor, never round: 99.996% must not be shown as 100.00%.
  const decimal = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const floor2 = (n: number) => decimal.format(Math.floor(n * 100 + 1e-9) / 100);

  const metals = [
    { symbol: 'AUXG', name: t('gold'), color: 'var(--metal-gold)', icon: '/auxg_icon.png' },
    { symbol: 'AUXS', name: t('silver'), color: 'var(--metal-silver)', icon: '/auxs_icon.png' },
    { symbol: 'AUXPT', name: t('platinum'), color: 'var(--metal-platinum)', icon: '/auxpt_icon.png' },
    { symbol: 'AUXPD', name: t('palladium'), color: 'var(--metal-palladium)', icon: '/auxpd_icon.png' },
  ].map((metal) => {
    const figure = snapshot?.metals[metal.symbol];
    return {
      ...metal,
      supply: figure ? grams.format(figure.supplyGrams) : null,
      allocated: figure ? grams.format(figure.vaultedGrams) : null,
      ratio: figure ? figure.ratio : null,
    };
  });

  // The headline is the weakest metal, and only when all four could be read.
  const ratios = metals.map((m) => m.ratio).filter((r): r is number => r !== null);
  const lowestRatio = ratios.length === metals.length ? Math.min(...ratios) : null;
  const overall = getCoverageStatus(lowestRatio, t);
  const overallColor =
    lowestRatio === null ? 'var(--text-muted)'
      : lowestRatio >= 1 ? 'var(--state-success)'
      : lowestRatio >= 0.995 ? 'var(--state-warning)'
      : 'var(--state-danger)';
  const asOf = snapshot
    ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(snapshot.asOf) + ' UTC'
    : null;

  const verificationMethods = [
    { title: t('dailyTitle'), desc: t('dailyDesc') },
    { title: t('vaultTitle'), desc: t('vaultDesc') },
    { title: t('thirdPartyTitle'), desc: t('thirdPartyDesc'), pending: true },
  ];

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <section className="mobile-pt" style={{ paddingTop: '160px', paddingBottom: '80px', position: 'relative', overflow: 'hidden' }}>
        <div className="hero-grid-overlay"></div>
        <div className="vignette"></div>

        <div className="mobile-padding" style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 1 }}>

          {/* Back */}
          <Link href="/trust-center" className="btn-tertiary" style={{ marginBottom: '32px', display: 'inline-flex' }}>
            <svg style={{ width: '16px', height: '16px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {t('backToTrustCenter')}
          </Link>

          {/* Hero */}
          <div style={{ marginBottom: '64px' }}>
            <h1 style={{ fontFamily: "'Inter', sans-serif", fontSize: '48px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              {t('title')} <span className="text-gold-gradient">{t('titleHighlight')}</span>
            </h1>
            <p style={{ fontSize: '18px', color: 'var(--text-muted)', maxWidth: '600px', lineHeight: 1.8 }}>
              {t('subtitle')}
            </p>
          </div>

          {/* Reserve Ratio Highlight */}
          <div style={{
            textAlign: 'center',
            padding: '48px 32px',
            background: 'var(--bg-secondary)',
            borderRadius: '16px',
            border: '1px solid var(--line)',
            marginBottom: '48px'
          }}>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {t('reserveRatioTitle')}
            </p>
            <p style={{ fontSize: '56px', fontWeight: 700, color: 'var(--aux-gold)', margin: '0 0 8px 0', fontFamily: "'Inter', sans-serif" }}>
              {lowestRatio === null ? '—' : `${floor2(lowestRatio)}x`}
            </p>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
              {lowestRatio === null ? t('messageUnavailable') : t('reserveRatioDesc')}
            </p>
          </div>

          {/* Verification Methods */}
          <div style={{ display: 'grid', gap: '16px', marginBottom: '48px' }}>
            {verificationMethods.map((method, i) => (
              <div key={i} className="card" style={{ padding: '32px', display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                <svg style={{ width: '20px', height: '20px', color: method.pending ? 'var(--text-muted)' : 'var(--aux-gold)', flexShrink: 0, marginTop: '2px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={method.pending ? 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z' : 'M4.5 12.75l6 6 9-13.5'} />
                </svg>
                <div>
                  <h3 style={{ fontFamily: "'Inter', sans-serif", fontSize: '17px', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 8px 0' }}>
                    {method.title}
                  </h3>
                  <p style={{ fontSize: '15px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.7 }}>
                    {method.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Overall Status */}
          <div className="card" style={{ padding: '24px', marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg style={{ width: '24px', height: '24px', color: overallColor }} fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 4px 0' }}>{t('systemStatus')}</p>
                  <p style={{ fontSize: '18px', fontWeight: 600, color: overallColor, margin: 0 }}>{lowestRatio !== null && lowestRatio >= 1 ? t('allAssetsFullyBacked') : overall.text}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-info">
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }}></span>
                  {t('issuerReported')}
                </span>
                {asOf && (
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    {t('updated')}: {asOf}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Metal Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '32px' }} className="grid-2">
            {metals.map((metal) => {
              const status = getCoverageStatus(metal.ratio, t);
              return (
                <div key={metal.symbol} className="card" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${metal.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        <Image src={metal.icon} alt={metal.name} width={28} height={28} style={{ objectFit: 'contain' }} />
                      </div>
                      <div>
                        <h3 style={{ fontFamily: "'Inter', sans-serif", fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{metal.symbol}</h3>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>{metal.name}</p>
                      </div>
                    </div>
                    <span className={`badge ${status.badge}`}>{status.text}</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>{t('tokenSupply')}</p>
                      <p className="font-mono" style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                        {metal.supply ?? '—'} {metal.supply && <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>g</span>}
                      </p>
                    </div>
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>{t('allocated')}</p>
                      <p className="font-mono" style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                        {metal.allocated ?? '—'} {metal.allocated && <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>g</span>}
                      </p>
                    </div>
                  </div>

                  {/* Coverage Bar */}
                  <div style={{ marginTop: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{t('coverageRatio')}</span>
                      <span className={`font-mono ${status.class}`} style={{ fontSize: '14px', fontWeight: 600 }}>
                        {metal.ratio === null ? '—' : `${floor2(metal.ratio * 100)}%`}
                      </span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--bg-elevated)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${Math.min((metal.ratio ?? 0) * 100, 100)}%`,
                        background: (metal.ratio ?? 0) >= 1 ? 'var(--state-success)' : (metal.ratio ?? 0) >= 0.995 ? 'var(--state-warning)' : 'var(--state-danger)',
                        borderRadius: '3px',
                        transition: 'width 0.3s ease'
                      }}></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Verification Info */}
          <div className="trust-callout trust-callout-info" style={{ marginBottom: '48px' }}>
            <svg style={{ width: '20px', height: '20px', color: 'var(--state-info)', flexShrink: 0 }} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div>
              <p style={{ color: 'var(--text-primary)', fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>
                {t('howVerificationWorksTitle')}
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0, lineHeight: 1.6 }}>
                {t('howVerificationWorksDesc')}
              </p>
              <p style={{ fontSize: '13px', margin: '8px 0 0 0', display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                <a href={RESERVES_FEED_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--aux-gold)' }}>{t('viewSignedReport')}</a>
                <a href="https://vault.auxite.io/proof-of-reserves" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--aux-gold)' }}>{t('viewAuxrReserves')}</a>
              </p>
            </div>
          </div>

          {/* CTA */}
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <Link href="/contact" className="btn-primary" style={{ textDecoration: 'none' }}>
              {t('ctaPrimary')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

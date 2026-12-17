import { Link } from '@/i18n/routing';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Image from 'next/image';
import { pageMetadata } from '@/i18n/metadata';
import { getTokenSupply, SUPPLY_FEED_URL } from '@/lib/reserves';
import type { Metadata } from 'next';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('reserveVerification', locale);
}

export default async function ReserveVerificationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('reserveVerification');

  const supply = await getTokenSupply();
  const grams = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });

  const metals = [
    { symbol: 'AUXG', name: t('gold'), color: 'var(--metal-gold)', icon: '/auxg_icon.png' },
    { symbol: 'AUXS', name: t('silver'), color: 'var(--metal-silver)', icon: '/auxs_icon.png' },
    { symbol: 'AUXPT', name: t('platinum'), color: 'var(--metal-platinum)', icon: '/auxpt_icon.png' },
    { symbol: 'AUXPD', name: t('palladium'), color: 'var(--metal-palladium)', icon: '/auxpd_icon.png' },
  ];

  const verificationMethods = [
    { title: t('storageTitle'), desc: t('storageDesc'), pending: false },
    { title: t('bankConfirmationTitle'), desc: t('bankConfirmationDesc'), pending: true },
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

          {/* Metal Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '32px' }} className="grid-2">
            {metals.map((metal) => {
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
                  </div>

                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>{t('tokenSupply')}</p>
                  <p className="font-mono" style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                    {supply[metal.symbol] === undefined ? '—' : `${grams.format(supply[metal.symbol]!)} g`}
                  </p>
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
                <a href={SUPPLY_FEED_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--aux-gold)' }}>{t('viewSupply')}</a>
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

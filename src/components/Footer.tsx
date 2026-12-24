'use client';

import { Link } from '@/i18n/routing';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');
  // The facts page is written in English and Turkish.
  const factsLocale = useLocale() === 'tr' ? 'tr' : 'en';
  const year = new Date().getFullYear();

  const productLinks = [
    { href: '/metals/auxg', label: 'AUXG (Gold)' },
    { href: '/metals/auxs', label: 'AUXS (Silver)' },
    { href: '/metals/auxpt', label: 'AUXPT (Platinum)' },
    { href: '/metals/auxpd', label: 'AUXPD (Palladium)' },
  ];

  const resourceLinks: { href: string; label: string; locale?: 'en' | 'tr' }[] = [
    { href: '/blog/auxite-key-facts', label: t('keyFacts'), locale: factsLocale },
    { href: '/how-it-works', label: tNav('howItWorks') },
    { href: '/whitepaper', label: tNav('whitepaper') },
    { href: '/faq', label: tNav('faq') },
    { href: '/yield', label: tNav('staking') },
  ];

  const trustLinks = [
    { href: '/trust-center', label: tNav('trustCenter') },
    { href: '/trust-center/custody', label: t('custodyArchitecture') },
    { href: '/trust-center/reserves', label: t('reserveVerification') },
    { href: '/trust-center/faq', label: t('institutionalFaq') },
  ];

  const legalLinks = [
    { href: '/legal/terms', label: tNav('terms') },
    { href: '/legal/privacy', label: tNav('privacy') },
    { href: '/legal/risk', label: tNav('risk') },
  ];

  return (
    <footer style={{ 
      background: 'var(--bg-primary)', 
      borderTop: '1px solid var(--line)',
      padding: '80px 0 40px'
    }}>
      <div className="mobile-padding" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        
        {/* Main Footer Grid */}
        <div className="footer-grid" style={{ 
          display: 'grid', 
          gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', 
          gap: '48px',
          marginBottom: '64px'
        }}>
          
          {/* Brand Column */}
          <div className="footer-brand">
            <Link href="/" style={{ display: 'inline-block', marginBottom: '16px' }}>
              <Image 
                src="/auxite-wallet-logo.png" 
                alt="Auxite" 
                width={140} 
                height={45}
                style={{ objectFit: 'contain' }}
              />
            </Link>
            
            <p style={{ 
              color: 'var(--aux-gold)', 
              fontSize: '12px', 
              fontWeight: 600,
              letterSpacing: '0.05em',
              marginBottom: '16px',
              opacity: 0.9
            }}>
              {tCommon('slogan')}
            </p>
            
            <p style={{ 
              color: 'var(--text-muted)', 
              fontSize: '14px', 
              lineHeight: 1.7,
              maxWidth: '280px',
              margin: 0
            }}>
              {t('description')}
            </p>
          </div>

          {/* Products Column */}
          <div>
            <h4 style={{ 
              fontFamily: "'Inter', sans-serif",
              fontSize: '13px', 
              fontWeight: 600, 
              color: 'var(--text-primary)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              marginBottom: '20px'
            }}>
              {t('products')}
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {productLinks.map((link) => (
                <li key={link.href} style={{ marginBottom: '12px' }}>
                  <Link 
                    href={link.href}
                    style={{ 
                      color: 'var(--text-muted)', 
                      fontSize: '14px', 
                      textDecoration: 'none'
                    }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 style={{ 
              fontFamily: "'Inter', sans-serif",
              fontSize: '13px', 
              fontWeight: 600, 
              color: 'var(--text-primary)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              marginBottom: '20px'
            }}>
              {t('resources')}
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {resourceLinks.map((link) => (
                <li key={link.href} style={{ marginBottom: '12px' }}>
                  <Link 
                    href={link.href}
                    locale={link.locale}
                    style={{ 
                      color: 'var(--text-muted)', 
                      fontSize: '14px', 
                      textDecoration: 'none'
                    }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust Column */}
          <div>
            <h4 style={{ 
              fontFamily: "'Inter', sans-serif",
              fontSize: '13px', 
              fontWeight: 600, 
              color: 'var(--text-primary)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              marginBottom: '20px'
            }}>
              {t('trust')}
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {trustLinks.map((link) => (
                <li key={link.href} style={{ marginBottom: '12px' }}>
                  <Link 
                    href={link.href}
                    style={{ 
                      color: 'var(--text-muted)', 
                      fontSize: '14px', 
                      textDecoration: 'none'
                    }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Column */}
          <div>
            <h4 style={{ 
              fontFamily: "'Inter', sans-serif",
              fontSize: '13px', 
              fontWeight: 600, 
              color: 'var(--text-primary)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              marginBottom: '20px'
            }}>
              {t('legal')}
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {legalLinks.map((link) => (
                <li key={link.href} style={{ marginBottom: '12px' }}>
                  <Link 
                    href={link.href}
                    style={{ 
                      color: 'var(--text-muted)', 
                      fontSize: '14px', 
                      textDecoration: 'none'
                    }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar - Institutional */}
        <div style={{
          borderTop: '1px solid var(--line)',
          paddingTop: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '32px'
        }}>
          {/* Operator Info - PROMINENT */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            padding: '32px 0',
            borderBottom: '1px solid var(--line)'
          }}>
            <p style={{
              color: 'var(--text-primary)',
              fontSize: '16px',
              fontWeight: 500,
              margin: 0,
              letterSpacing: '-0.01em'
            }}>
              Operated by <span style={{ color: 'var(--aux-gold)' }}>Aurum Ledger Limited</span>
            </p>
            <p style={{
              color: 'var(--text-muted)',
              fontSize: '14px',
              margin: 0,
              textAlign: 'center',
              lineHeight: 1.6
            }}>
              Company No. 79809097<br />
              Unit 1411, 14/F, Cosco Tower, 183 Queen&apos;s Road Central, Sheung Wan, Hong Kong
            </p>
            <a
              href="mailto:contact@aurumledger.io"
              style={{
                color: 'var(--aux-gold)',
                fontSize: '14px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <svg style={{ width: '14px', height: '14px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              contact@aurumledger.io
            </a>
            <p style={{
              color: 'var(--text-muted)',
              fontSize: '13px',
              margin: 0,
              marginTop: '8px',
              fontStyle: 'italic'
            }}>
              Auxite is a product and brand of Aurum Ledger Limited, part of{' '}
              <a href="https://auxitegroup.com" target="_blank" rel="noopener" style={{ color: 'var(--aux-gold)', textDecoration: 'none' }}>Auxite Group</a>.
            </p>
            <a
              href="https://auxitegroup.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: 'var(--aux-gold)',
                fontSize: '13px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 20px',
                border: '1px solid rgba(201,162,77,0.3)',
                borderRadius: '8px',
                marginTop: '8px',
                transition: 'all 0.2s ease'
              }}
            >
              Auxite Group
              <svg style={{ width: '14px', height: '14px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>

          {/* Join Our Community */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
            padding: '32px 0',
            borderBottom: '1px solid var(--line)'
          }}>
            <p style={{
              color: 'var(--text-primary)',
              fontSize: '16px',
              fontWeight: 500,
              margin: 0,
              letterSpacing: '-0.01em'
            }}>
              Join Our Community
            </p>
            <div style={{
              display: 'flex',
              gap: '16px',
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}>
              {/* X (Twitter) */}
              <a
                href="https://x.com/AuxiteGlobal"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--text-muted)',
                  fontSize: '14px',
                  textDecoration: 'none',
                  padding: '10px 18px',
                  border: '1px solid var(--line)',
                  borderRadius: '8px',
                  transition: 'all 0.2s ease'
                }}
              >
                <svg style={{ width: '16px', height: '16px' }} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                X
              </a>
              {/* Telegram */}
              <a
                href="https://t.me/auxite"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--text-muted)',
                  fontSize: '14px',
                  textDecoration: 'none',
                  padding: '10px 18px',
                  border: '1px solid var(--line)',
                  borderRadius: '8px',
                  transition: 'all 0.2s ease'
                }}
              >
                <svg style={{ width: '16px', height: '16px' }} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
                Telegram
              </a>
              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/company/auxiteofficial"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--text-muted)',
                  fontSize: '14px',
                  textDecoration: 'none',
                  padding: '10px 18px',
                  border: '1px solid var(--line)',
                  borderRadius: '8px',
                  transition: 'all 0.2s ease'
                }}
              >
                <svg style={{ width: '16px', height: '16px' }} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                LinkedIn
              </a>
              {/* Instagram */}
              <a
                href="https://instagram.com/auxiteofficial"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--text-muted)',
                  fontSize: '14px',
                  textDecoration: 'none',
                  padding: '10px 18px',
                  border: '1px solid var(--line)',
                  borderRadius: '8px',
                  transition: 'all 0.2s ease'
                }}
              >
                <svg style={{ width: '16px', height: '16px' }} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z" />
                </svg>
                Instagram
              </a>
            </div>
          </div>

          {/* Security Notice */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '16px 24px',
            background: 'rgba(47,111,98,0.08)',
            border: '1px solid rgba(47,111,98,0.15)',
            borderRadius: '8px'
          }}>
            <svg style={{ width: '16px', height: '16px', color: '#2F6F62', flexShrink: 0 }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <p style={{
              color: 'var(--text-muted)',
              fontSize: '13px',
              margin: 0,
              lineHeight: 1.5
            }}>
              Auxite never requests private keys, recovery phrases, or unsolicited downloads.
            </p>
          </div>

          {/* Copyright & Backing */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0 }}>
              {t('copyright', { year })}
            </p>

            <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg style={{ width: '14px', height: '14px', color: 'var(--state-success)' }} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {t('backed')}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

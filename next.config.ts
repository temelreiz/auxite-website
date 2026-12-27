import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // v2.0 described AUXR as hedged 1:1 through a regulated broker; the
        // current whitepaper (v2.2) states the real backing and hedging status.
        source: '/documents/AUXR_Whitepaper_v2.0.pdf',
        destination: 'https://vault.auxite.io/AUXR_Whitepaper.pdf',
        permanent: false,
      },
      {
        // Earlier metals whitepapers claimed independent custody and legal
        // segregation; v3.1 withdraws those statements.
        source: '/documents/:file(Auxite_Whitepaper_V3.2.pdf|Auxite_Whitepaper_V3.1.pdf|Auxite_Whitepaper_V2.0.pdf|Auxite_Whitepaper_v1.0.pdf)',
        destination: '/documents/Auxite_Whitepaper_V3.3.pdf',
        permanent: false,
      },
      {
        source: '/',
        destination: '/en',
        permanent: true,
      },
      {
        source: '/wallet',
        destination: 'https://vault.auxite.io',
        permanent: true,
      },
      {
        source: '/wallet/:path*',
        destination: 'https://vault.auxite.io/:path*',
        permanent: true,
      },
      {
        source: '/vault',
        destination: 'https://vault.auxite.io',
        permanent: true,
      },
      {
        source: '/vault/:path*',
        destination: 'https://vault.auxite.io/:path*',
        permanent: true,
      },
      {
        source: '/auxr',
        destination: 'https://vault.auxite.io/auxr',
        permanent: false,
      },
      {
        source: '/:locale(en|tr|de|fr|ar|ru)/auxr',
        destination: 'https://vault.auxite.io/auxr',
        permanent: false,
      },
      {
        source: '/rewards',
        destination: 'https://vault.auxite.io/rewards',
        permanent: false,
      },
      {
        source: '/:locale(en|tr|de|fr|ar|ru)/rewards',
        destination: 'https://vault.auxite.io/rewards',
        permanent: false,
      },
      {
        // Cited by third parties and by the AUXR contract; used to be a 404.
        source: '/proof-of-reserves',
        destination: '/en/trust-center/reserves',
        permanent: false,
      },
      {
        source: '/:locale(en|tr|de|fr|ar|ru)/proof-of-reserves',
        destination: '/:locale/trust-center/reserves',
        permanent: false,
      },
      {
        source: '/stake',
        destination: '/en/yield',
        permanent: true,
      },
      {
        source: '/:locale/stake',
        destination: '/:locale/yield',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);

// src/app/app/route.ts
// Smart store/app redirect for marketing links (Instagram bio/story, ads, etc.).
//
//   auxite.io/app  →  device-aware:
//     • Android → Google Play (install)
//     • iOS     → App Store when IOS_LIVE, else the web radio (app not live yet)
//     • desktop / other → web radio
//
// The link itself is PERMANENT: post it once in the IG bio / story / ads. When
// the iOS App Store listing goes live, flip IOS_LIVE to true here — nothing
// posted anywhere needs to change. UTM params are forwarded so organic vs paid
// traffic stays attributable (Android via the Play install referrer; web via the
// query string).
//
// NOTE: the next-intl middleware matcher is ['/', '/(en|tr|de|fr|ar|ru)/:path*'],
// so /app is NOT locale-rewritten — this handler is reached directly.

import { NextRequest } from 'next/server';
import { appRedirect } from '@/lib/app-redirect';

export const dynamic = 'force-dynamic';

export function GET(req: NextRequest) {
  return appRedirect(req);
}

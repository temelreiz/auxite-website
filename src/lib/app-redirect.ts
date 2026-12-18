// src/lib/app-redirect.ts
// Device-aware store redirect shared by auxite.io/app and short campaign links
// (auxite.io/br …): Android → Google Play (UTM via the install referrer),
// iOS → App Store, desktop/other → web, keeping UTM.

import { NextRequest, NextResponse } from 'next/server';

const PLAY_STORE = 'https://play.google.com/store/apps/details?id=io.auxite.vault';
const APP_STORE = 'https://apps.apple.com/app/id6779338404';
const WEB = 'https://auxite.io/?radio=1';

// Flip to true once the iOS app is live on the App Store (then iOS → App Store).
const IOS_LIVE = true;

/** Redirect to the store for this device; `preset` UTM fill in what the link lacks. */
export function appRedirect(req: NextRequest, preset: Record<string, string> = {}) {
  const ua = (req.headers.get('user-agent') || '').toLowerCase();
  const isAndroid = ua.includes('android');
  const isIOS = /iphone|ipad|ipod/.test(ua);

  // Collect incoming UTM params to forward.
  const utm = new URLSearchParams();
  req.nextUrl.searchParams.forEach((v, k) => {
    if (k.startsWith('utm_')) utm.append(k, v);
  });
  for (const [k, v] of Object.entries(preset)) if (!utm.has(k)) utm.set(k, v);

  if (isAndroid) {
    // Play carries attribution via the install referrer.
    const ref = utm.toString();
    const target = ref ? `${PLAY_STORE}&referrer=${encodeURIComponent(ref)}` : PLAY_STORE;
    return NextResponse.redirect(target, 302);
  }

  if (isIOS && IOS_LIVE) {
    return NextResponse.redirect(APP_STORE, 302);
  }

  // iOS (app not live) + desktop/other → web radio, keeping UTM (+ radio=1).
  const web = new URL(WEB);
  utm.forEach((v, k) => web.searchParams.set(k, v));
  return NextResponse.redirect(web.toString(), 302);
}

// src/app/br/route.ts
// auxite.io/br: short link for the Brazil Auxite Pay posts (Instagram bio/story).
// Same as auxite.io/app?utm_source=instagram&utm_campaign=pay_br.

import { NextRequest } from 'next/server';
import { appRedirect } from '@/lib/app-redirect';

export const dynamic = 'force-dynamic';

export function GET(req: NextRequest) {
  return appRedirect(req, { utm_source: 'instagram', utm_campaign: 'pay_br' });
}

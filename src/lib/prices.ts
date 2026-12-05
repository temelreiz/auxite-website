// src/lib/prices.ts
//
// Data + helpers for the gram-price pages (/{locale}/prices, /prices/{metal},
// /prices/{metal}/{currency}). Prices come from the wallet's public endpoint
// (vault.auxite.io/api/public/metal-prices), which publishes null rather than a
// stale or guessed value. Everything renders on the server with fixed Latin
// digits, so there is no client re-formatting (the /markets hydration bug).
//
// Indexing is staged (docs: pseo-gram-price-plan.md): only the pilot set is
// indexable and in the sitemap; every other combination renders for users but
// carries noindex until the pilot shows search demand.

export const PRICES_API = 'https://vault.auxite.io/api/public/metal-prices';
export const VAULT_URL = 'https://vault.auxite.io';
export const BASE_URL = 'https://auxite.io';
export const LOCALES = ['en', 'tr', 'de', 'fr', 'ar', 'ru'] as const;

export const METALS = {
  gold: { symbol: 'AUXG', token: 'auxg', icon: '/auxg_icon.png' },
  silver: { symbol: 'AUXS', token: 'auxs', icon: '/auxs_icon.png' },
  platinum: { symbol: 'AUXPT', token: 'auxpt', icon: '/auxpt_icon.png' },
  palladium: { symbol: 'AUXPD', token: 'auxpd', icon: '/auxpd_icon.png' },
} as const;
export type MetalKey = keyof typeof METALS;
export const METAL_KEYS = Object.keys(METALS) as MetalKey[];
export const isMetal = (m: string): m is MetalKey => m in METALS;

export const CURRENCIES = ['usd', 'eur', 'try', 'aed', 'sar', 'rub'] as const;
export type CurrencyKey = (typeof CURRENCIES)[number];
export const isCurrency = (c: string): c is CurrencyKey => (CURRENCIES as readonly string[]).includes(c);

// ── Staged indexing ─────────────────────────────────────────────────────────
const PILOT_LOCALES = new Set(['en', 'ar', 'ru']);
const PILOT_METALS = new Set<MetalKey>(['platinum', 'palladium']);
const PILOT_CURRENCIES = new Set<CurrencyKey>(['aed', 'sar', 'rub', 'eur']);

// Gulf gold/silver (2026-12-06): "gold rate dubai today" ~1M/mo, "سعر الذهب اليوم"
// ~368K/mo in the UAE (DataForSEO). Opened in English and Arabic only.
const GULF_LOCALES = new Set(['en', 'ar']);
const GULF_METALS = new Set<MetalKey>(['gold', 'silver']);
const GULF_CURRENCIES = new Set<CurrencyKey>(['aed', 'sar']);

/** Hub (no metal), metal hub (metal only) or spoke (metal + currency). */
export function isIndexable(locale: string, metal?: MetalKey, currency?: CurrencyKey): boolean {
  if (!PILOT_LOCALES.has(locale)) return false;
  if (!metal) return true;
  if (!currency) return true;
  if (PILOT_METALS.has(metal) && PILOT_CURRENCIES.has(currency)) return true;
  return GULF_LOCALES.has(locale) && GULF_METALS.has(metal) && GULF_CURRENCIES.has(currency);
}

/** Every indexable path (without locale) with the locales it is indexable in, for the sitemap. */
export function indexablePaths(): Array<{ path: string; locales: string[] }> {
  const all = [...PILOT_LOCALES];
  const out = ['/prices', ...METAL_KEYS.map((m) => `/prices/${m}`)].map((path) => ({ path, locales: all }));
  for (const m of PILOT_METALS) for (const c of PILOT_CURRENCIES) out.push({ path: `/prices/${m}/${c}`, locales: all });
  for (const m of GULF_METALS) for (const c of GULF_CURRENCIES) out.push({ path: `/prices/${m}/${c}`, locales: [...GULF_LOCALES] });
  return out;
}
export const PILOT_LOCALE_LIST = [...PILOT_LOCALES];

// ── Data ────────────────────────────────────────────────────────────────────
export interface PublicPrices {
  updatedAt: number;
  spotAsOf: number | null;
  metals: Record<MetalKey, { symbol: string; spotUsdPerGram: number | null; buyUsdPerGram: number | null; sellUsdPerGram: number | null }>;
  fx: { perUsd: Partial<Record<string, number>>; asOf: Partial<Record<string, string>>; fetchedAt: number };
}

export interface SpotHistory {
  metal: MetalKey;
  points: Array<{ date: string; spotUsdPerGram: number }>;
  high: number | null;
  low: number | null;
  average: number | null;
}

export async function getPrices(): Promise<PublicPrices | null> {
  try {
    const res = await fetch(PRICES_API, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return (await res.json()) as PublicPrices;
  } catch {
    return null;
  }
}

export async function getHistory(metal: MetalKey, days = 30): Promise<SpotHistory | null> {
  try {
    const res = await fetch(`${PRICES_API}/history?metal=${metal}&days=${days}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return (await res.json()) as SpotHistory;
  } catch {
    return null;
  }
}

/** USD per gram → currency per gram, or null when either side is unknown. */
export function convert(usd: number | null | undefined, currency: CurrencyKey, prices: PublicPrices | null): number | null {
  if (usd === null || usd === undefined || !prices) return null;
  const rate = prices.fx.perUsd[currency.toUpperCase()];
  return typeof rate === 'number' && rate > 0 ? usd * rate : null;
}

// ── Formatting (server only, Latin digits in every locale) ─────────────────
const nfLocale = (locale: string) => `${locale}-u-nu-latn`;

export function formatMoney(value: number | null, currency: CurrencyKey, locale: string): string | null {
  if (value === null || !Number.isFinite(value)) return null;
  const digits = value >= 1000 ? 0 : value >= 10 ? 2 : 3;
  return new Intl.NumberFormat(nfLocale(locale), {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatNumber(value: number, locale: string, maxDigits = 4): string {
  return new Intl.NumberFormat(nfLocale(locale), { maximumFractionDigits: maxDigits }).format(value);
}

export function formatUtc(ts: number, locale: string): string {
  return new Intl.DateTimeFormat(nfLocale(locale), {
    timeZone: 'UTC',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(ts));
}

export const WEIGHTS = [
  { key: 'g1', grams: 1 },
  { key: 'g10', grams: 10 },
  { key: 'oz', grams: 31.1035 },
  { key: 'g100', grams: 100 },
  { key: 'kg', grams: 1000 },
] as const;

export const KARATS = [
  { karat: 24, purity: 0.999 },
  { karat: 22, purity: 0.9167 },
  { karat: 21, purity: 0.875 },
  { karat: 18, purity: 0.75 },
] as const;

/** Which reference a currency's rate comes from (see wallet fx-reference.ts). */
export function rateSource(currency: CurrencyKey): 'usd' | 'peg' | 'ecb' | 'cbr' {
  if (currency === 'usd') return 'usd';
  if (currency === 'aed' || currency === 'sar') return 'peg';
  if (currency === 'rub') return 'cbr';
  return 'ecb';
}

/** UTM-tagged link into the app for a price page CTA. */
export function vaultCta(metal: MetalKey, currency?: CurrencyKey): string {
  const content = currency ? `${metal}-${currency}` : metal;
  return `${VAULT_URL}/?utm_source=seo&utm_medium=organic&utm_campaign=gram-price&utm_content=${content}`;
}

export function alternates(path: string) {
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l, `${BASE_URL}/${l}${path}`]));
  languages['x-default'] = `${BASE_URL}/en${path}`;
  return languages;
}

// Live token supply for the Reserve Verification page.
//
// Only on-chain supply is shown. Vault figures and coverage ratios stay off the
// site until the bank has confirmed them in writing. Never hardcode figures
// here: if the feed cannot be read, the page shows none.

export const SUPPLY_FEED_URL = 'https://vault.auxite.io/api/supply';

export type TokenSupply = Record<string, number | undefined>;

export async function getTokenSupply(): Promise<TokenSupply> {
  try {
    const res = await fetch(SUPPLY_FEED_URL, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return {};
    const data = await res.json();
    if (!data?.success || !Array.isArray(data.tokens)) return {};
    const supply: TokenSupply = {};
    for (const token of data.tokens) {
      const total = token?.totalSupply;
      if (typeof total === 'number' && Number.isFinite(total) && total > 0) supply[token.symbol] = total;
    }
    return supply;
  } catch {
    return {};
  }
}

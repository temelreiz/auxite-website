// Live reserve figures for the Reserve Verification page.
//
// Source: the issuer's signed self-attestation (recorded vault holdings vs.
// on-chain token supply). These figures must never be hardcoded on the site:
// if the feed cannot be read, the page says so instead of showing numbers.

export const RESERVES_FEED_URL = 'https://vault.auxite.io/api/proof-of-reserves/attestation';

export interface ReserveFigure {
  supplyGrams: number;
  vaultedGrams: number;
  ratio: number;
}

export interface ReserveSnapshot {
  asOf: Date;
  metals: Record<string, ReserveFigure | undefined>;
}

const isPositive = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;

export async function getReserveSnapshot(): Promise<ReserveSnapshot | null> {
  try {
    const res = await fetch(RESERVES_FEED_URL, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const report = data?.attestation?.report;
    if (!data?.success || !isPositive(report?.asOf) || !Array.isArray(report?.metals)) return null;

    // Metals whose vault record could not be read are reported as 0 by the
    // feed; treat them as "no data", not as a shortfall.
    const missing: string[] = Array.isArray(data?.reserves?.missing) ? data.reserves.missing : [];
    const metals: ReserveSnapshot['metals'] = {};
    for (const m of report.metals) {
      if (missing.includes(m?.symbol) || !isPositive(m?.requiredMg)) continue;
      if (typeof m.reservesMg !== 'number' || !Number.isFinite(m.reservesMg) || m.reservesMg < 0) continue;
      metals[m.symbol] = {
        supplyGrams: m.requiredMg / 1000,
        vaultedGrams: m.reservesMg / 1000,
        ratio: m.reservesMg / m.requiredMg,
      };
    }
    return { asOf: new Date(report.asOf * 1000), metals };
  } catch {
    return null;
  }
}

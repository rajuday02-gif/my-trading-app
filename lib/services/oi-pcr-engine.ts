import { getConfiguredProvider } from "@/lib/providers/registry";
import type { BrokerProviderName, OptionChainRow, OptionIntelligence } from "@/lib/types";

export function calculateMaxPain(rows: OptionChainRow[]) {
  if (!rows.length) return null;
  const strikes = rows.map((row) => row.strike);
  const painByStrike = strikes.map((settlement) => {
    const pain = rows.reduce((sum, row) => sum + Math.max(0, settlement - row.strike) * row.ceOi + Math.max(0, row.strike - settlement) * row.peOi, 0);
    return { strike: settlement, pain };
  });
  return painByStrike.sort((a, b) => a.pain - b.pain)[0]?.strike ?? null;
}

export function calculateOptionIntelligence(symbol: string, expiry: string, rows: OptionChainRow[]): OptionIntelligence {
  const totalCeOi = rows.reduce((sum, row) => sum + row.ceOi, 0);
  const totalPeOi = rows.reduce((sum, row) => sum + row.peOi, 0);
  const ivValues = rows.flatMap((row) => [row.ceIv, row.peIv]).filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  return {
    symbol,
    expiry,
    totalCeOi,
    totalPeOi,
    totalChangeInOi: rows.reduce((sum, row) => sum + row.ceChangeOi + row.peChangeOi, 0),
    pcr: totalCeOi ? totalPeOi / totalCeOi : 0,
    averageIv: ivValues.length ? ivValues.reduce((sum, value) => sum + value, 0) / ivValues.length : null,
    maxPain: calculateMaxPain(rows),
    rows,
    updatedAt: new Date().toISOString()
  };
}

export class OiPcrService {
  async getOptionIntelligence(symbol: string, expiry = "", provider?: BrokerProviderName) {
    const rows = await getConfiguredProvider(provider).getOptionChain(symbol, expiry);
    return calculateOptionIntelligence(symbol, expiry, rows);
  }
}

export const oiPcrService = new OiPcrService();

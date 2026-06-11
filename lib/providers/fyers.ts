import { isProviderConfigured, providerConfig } from "@/lib/config";
import { ServiceError } from "@/lib/errors/service-error";
import type { IndexQuote, InstrumentSearchResult, OptionChainRow, ProviderHealth, StockQuote } from "@/lib/types";
import { fetchJson, numberFrom } from "./http";
import type { MarketDataProvider } from "./market-data-provider";

const INDEX_MAP = {
  NIFTY: "NSE:NIFTY50-INDEX",
  BANKNIFTY: "NSE:NIFTYBANK-INDEX",
  FINNIFTY: "NSE:FINNIFTY-INDEX",
  "INDIA VIX": "NSE:INDIAVIX-INDEX"
} as const;

type FyersQuote = { n: string; v: { lp: number; ch: number; chp: number; high_price?: number; low_price?: number; open_price?: number; prev_close_price?: number; volume?: number } };

export class FyersProvider implements MarketDataProvider {
  readonly name = "fyers" as const;
  private readonly config = providerConfig.fyers;

  health(): ProviderHealth {
    return { provider: this.name, configured: isProviderConfigured(this.name), baseUrl: this.config.baseUrl, lastCheckedAt: new Date().toISOString() };
  }

  private headers() {
    if (!isProviderConfigured(this.name)) throw new ServiceError("Fyers provider is not configured. Set FYERS_CLIENT_ID and FYERS_ACCESS_TOKEN.", 503);
    return { Authorization: `${this.config.clientId}:${this.config.accessToken}` };
  }

  async getIndexQuotes(): Promise<IndexQuote[]> {
    const symbols = Object.values(INDEX_MAP).join(",");
    const data = await fetchJson<{ s: string; d: FyersQuote[] }>(`${this.config.baseUrl}/data/quotes?symbols=${encodeURIComponent(symbols)}`, { headers: this.headers() });
    return Object.entries(INDEX_MAP).map(([symbol, providerSymbol]) => {
      const quote = data.d.find((item) => item.n === providerSymbol)?.v;
      if (!quote) throw new ServiceError(`No Fyers quote returned for ${providerSymbol}`, 404);
      return { symbol: symbol as IndexQuote["symbol"], providerSymbol, exchange: "NSE", ltp: numberFrom(quote.lp), change: numberFrom(quote.ch), changePercent: numberFrom(quote.chp), volume: numberFrom(quote.volume), updatedAt: new Date().toISOString(), provider: this.name };
    });
  }

  async getStockQuote(symbol: string, exchange: "NSE" | "BSE" = "NSE"): Promise<StockQuote> {
    const providerSymbol = `${exchange}:${symbol.toUpperCase()}-EQ`;
    const data = await fetchJson<{ d: FyersQuote[] }>(`${this.config.baseUrl}/data/quotes?symbols=${encodeURIComponent(providerSymbol)}`, { headers: this.headers() });
    const quote = data.d.find((item) => item.n === providerSymbol)?.v;
    if (!quote) throw new ServiceError(`No Fyers quote returned for ${providerSymbol}`, 404);
    return { symbol: symbol.toUpperCase(), exchange, ltp: numberFrom(quote.lp), dayHigh: numberFrom(quote.high_price), dayLow: numberFrom(quote.low_price), open: numberFrom(quote.open_price), previousClose: numberFrom(quote.prev_close_price), volume: numberFrom(quote.volume), updatedAt: new Date().toISOString(), provider: this.name };
  }

  async searchInstruments(query: string): Promise<InstrumentSearchResult[]> {
    throw new ServiceError("Fyers symbol search requires the instrument master file to be synced into PostgreSQL. Use /api/cron/refresh?job=instruments after configuring the feed.", 501, { query });
  }

  async getOptionChain(symbol: string, expiry?: string): Promise<OptionChainRow[]> {
    const url = new URL(`${this.config.baseUrl}/data/options-chain-v3`);
    url.searchParams.set("symbol", symbol);
    if (expiry) url.searchParams.set("expiry", expiry);
    const data = await fetchJson<{ data?: { optionsChain?: Array<Record<string, unknown>> } }>(url.toString(), { headers: this.headers() });
    const rows = data.data?.optionsChain ?? [];
    return rows.filter((row) => row.strike_price).map((row) => ({
      symbol,
      expiry: String(row.expiry ?? expiry ?? ""),
      strike: numberFrom(row.strike_price),
      ceOi: numberFrom(row.callOi ?? row.ce_oi),
      peOi: numberFrom(row.putOi ?? row.pe_oi),
      ceChangeOi: numberFrom(row.callOiChange ?? row.ce_oich),
      peChangeOi: numberFrom(row.putOiChange ?? row.pe_oich),
      ceIv: row.callIv ? numberFrom(row.callIv) : undefined,
      peIv: row.putIv ? numberFrom(row.putIv) : undefined,
      underlyingValue: row.underlyingValue ? numberFrom(row.underlyingValue) : undefined
    }));
  }
}

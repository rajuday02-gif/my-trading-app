import { providerConfig, isProviderConfigured } from "@/lib/config";
import type { IndexQuote, InstrumentSearchResult, OptionChainRow, ProviderHealth, StockQuote } from "@/lib/types";
import type { MarketDataProvider } from "./market-data-provider";
import { fetchJson, numberFrom } from "./http";
import { ServiceError } from "@/lib/errors/service-error";

const INDEX_MAP = {
  NIFTY: "NSE:NIFTY 50",
  BANKNIFTY: "NSE:NIFTY BANK",
  FINNIFTY: "NSE:NIFTY FIN SERVICE",
  "INDIA VIX": "NSE:INDIA VIX"
} as const;

type KiteQuote = Record<string, { last_price: number; volume?: number; ohlc?: { high?: number; low?: number; open?: number; close?: number }; net_change?: number }>;

export class ZerodhaProvider implements MarketDataProvider {
  readonly name = "zerodha" as const;
  private readonly config = providerConfig.zerodha;

  health(): ProviderHealth {
    return { provider: this.name, configured: isProviderConfigured(this.name), baseUrl: this.config.baseUrl, lastCheckedAt: new Date().toISOString() };
  }

  private headers() {
    if (!isProviderConfigured(this.name)) throw new ServiceError("Zerodha provider is not configured. Set ZERODHA_API_KEY and ZERODHA_ACCESS_TOKEN.", 503);
    return { "X-Kite-Version": "3", Authorization: `token ${this.config.apiKey}:${this.config.accessToken}` };
  }

  async getIndexQuotes(): Promise<IndexQuote[]> {
    const instruments = Object.values(INDEX_MAP).map(encodeURIComponent).join("&i=");
    const data = await fetchJson<{ data: KiteQuote }>(`${this.config.baseUrl}/quote?i=${instruments}`, { headers: this.headers() });
    return Object.entries(INDEX_MAP).map(([symbol, providerSymbol]) => {
      const quote = data.data[providerSymbol];
      const previousClose = numberFrom(quote?.ohlc?.close);
      const ltp = numberFrom(quote?.last_price);
      const change = numberFrom(quote?.net_change, previousClose ? ltp - previousClose : 0);
      return { symbol: symbol as IndexQuote["symbol"], providerSymbol, exchange: "NSE", ltp, change, changePercent: previousClose ? (change / previousClose) * 100 : 0, volume: quote?.volume, updatedAt: new Date().toISOString(), provider: this.name };
    });
  }

  async getStockQuote(symbol: string, exchange: "NSE" | "BSE" = "NSE"): Promise<StockQuote> {
    const providerSymbol = `${exchange}:${symbol.toUpperCase()}`;
    const data = await fetchJson<{ data: KiteQuote }>(`${this.config.baseUrl}/quote?i=${encodeURIComponent(providerSymbol)}`, { headers: this.headers() });
    const quote = data.data[providerSymbol];
    if (!quote) throw new ServiceError(`No Zerodha quote returned for ${providerSymbol}`, 404);
    return { symbol: symbol.toUpperCase(), exchange, ltp: numberFrom(quote.last_price), dayHigh: numberFrom(quote.ohlc?.high), dayLow: numberFrom(quote.ohlc?.low), open: numberFrom(quote.ohlc?.open), previousClose: numberFrom(quote.ohlc?.close), volume: numberFrom(quote.volume), updatedAt: new Date().toISOString(), provider: this.name };
  }

  async searchInstruments(query: string): Promise<InstrumentSearchResult[]> {
    const response = await fetch(`${this.config.baseUrl}/instruments`, { headers: this.headers(), cache: "no-store" });
    if (!response.ok) throw new ServiceError("Unable to load Zerodha instruments", response.status);
    const csv = await response.text();
    return csv.split("\n").slice(1).filter((line) => line.toUpperCase().includes(query.toUpperCase())).slice(0, 25).map((line) => {
      const [token, , tradingsymbol, name, , , , , , , , exchange] = line.split(",");
      return { symbol: tradingsymbol, name: name || tradingsymbol, exchange: exchange === "BSE" ? "BSE" : "NSE", token, provider: this.name };
    });
  }

  async getOptionChain(): Promise<OptionChainRow[]> {
    throw new ServiceError("Zerodha does not expose a normalized option-chain endpoint through this provider. Configure Angel One or Fyers for OI/PCR.", 501);
  }
}

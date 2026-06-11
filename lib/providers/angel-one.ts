import { isProviderConfigured, providerConfig } from "@/lib/config";
import { ServiceError } from "@/lib/errors/service-error";
import type { IndexQuote, InstrumentSearchResult, OptionChainRow, ProviderHealth, StockQuote } from "@/lib/types";
import { fetchJson, numberFrom } from "./http";
import type { MarketDataProvider } from "./market-data-provider";

const INDEX_TOKENS = [
  { symbol: "NIFTY", providerSymbol: "NIFTY", token: "99926000" },
  { symbol: "BANKNIFTY", providerSymbol: "BANKNIFTY", token: "99926009" },
  { symbol: "FINNIFTY", providerSymbol: "FINNIFTY", token: "99926037" },
  { symbol: "INDIA VIX", providerSymbol: "INDIA VIX", token: "99926017" }
] as const;

type AngelQuote = { tradingSymbol?: string; ltp?: number; netChange?: number; percentChange?: number; high?: number; low?: number; open?: number; close?: number; tradeVolume?: number };

export class AngelOneProvider implements MarketDataProvider {
  readonly name = "angel-one" as const;
  private readonly config = providerConfig["angel-one"];

  health(): ProviderHealth {
    return { provider: this.name, configured: isProviderConfigured(this.name), baseUrl: this.config.baseUrl, lastCheckedAt: new Date().toISOString() };
  }

  private headers() {
    if (!isProviderConfigured(this.name)) throw new ServiceError("Angel One provider is not configured. Set ANGEL_ONE_API_KEY, ANGEL_ONE_CLIENT_CODE and ANGEL_ONE_ACCESS_TOKEN.", 503);
    return { "X-PrivateKey": this.config.apiKey!, "X-ClientLocalIP": "127.0.0.1", "X-ClientPublicIP": "127.0.0.1", "X-MACAddress": "00:00:00:00:00:00", "X-UserType": "USER", "X-SourceID": "WEB", Authorization: `Bearer ${this.config.accessToken}` };
  }

  async getIndexQuotes(): Promise<IndexQuote[]> {
    const tokenMap = INDEX_TOKENS.map((item) => item.token);
    const data = await fetchJson<{ data?: { fetched?: AngelQuote[] } }>(`${this.config.baseUrl}/rest/secure/angelbroking/market/v1/quote/`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ mode: "FULL", exchangeTokens: { NSE: tokenMap } })
    });
    return INDEX_TOKENS.map((index) => {
      const quote = data.data?.fetched?.find((item) => item.tradingSymbol === index.providerSymbol || item.tradingSymbol?.includes(index.providerSymbol));
      if (!quote) throw new ServiceError(`No Angel One quote returned for ${index.providerSymbol}`, 404);
      return { symbol: index.symbol, providerSymbol: index.providerSymbol, exchange: "NSE", ltp: numberFrom(quote.ltp), change: numberFrom(quote.netChange), changePercent: numberFrom(quote.percentChange), volume: numberFrom(quote.tradeVolume), updatedAt: new Date().toISOString(), provider: this.name };
    });
  }

  async getStockQuote(symbol: string, exchange: "NSE" | "BSE" = "NSE"): Promise<StockQuote> {
    throw new ServiceError("Angel One stock quotes require a symbol-token lookup from the instrument master before quote retrieval.", 501, { symbol, exchange });
  }

  async searchInstruments(query: string): Promise<InstrumentSearchResult[]> {
    const instruments = await fetchJson<Array<Record<string, unknown>>>("https://margincalculator.angelbroking.com/OpenAPI_File/files/OpenAPIScripMaster.json");
    return instruments.filter((item) => String(item.symbol ?? item.name ?? "").toUpperCase().includes(query.toUpperCase())).slice(0, 25).map((item) => ({ symbol: String(item.symbol ?? item.name), name: String(item.name ?? item.symbol), exchange: String(item.exch_seg) === "BSE" ? "BSE" : "NSE", token: String(item.token ?? ""), lotSize: numberFrom(item.lotsize), tickSize: numberFrom(item.tick_size), provider: this.name }));
  }

  async getOptionChain(): Promise<OptionChainRow[]> {
    throw new ServiceError("Angel One option-chain normalization is implemented through live quote tokens after instrument master sync. Use Fyers for direct chain ingestion or sync contracts to PostgreSQL.", 501);
  }
}

import { getConfiguredProvider, providerHealth } from "@/lib/providers/registry";
import type { BrokerProviderName, IndexQuote, InstrumentSearchResult, StockQuote } from "@/lib/types";

export class MarketService {
  async getLiveIndices(provider?: BrokerProviderName): Promise<IndexQuote[]> {
    return getConfiguredProvider(provider).getIndexQuotes();
  }

  async getStockQuote(symbol: string, exchange: "NSE" | "BSE" = "NSE", provider?: BrokerProviderName): Promise<StockQuote> {
    return getConfiguredProvider(provider).getStockQuote(symbol, exchange);
  }

  async searchStocks(query: string, provider?: BrokerProviderName): Promise<InstrumentSearchResult[]> {
    if (!query.trim()) return [];
    return getConfiguredProvider(provider).searchInstruments(query);
  }

  getProviderHealth() {
    return providerHealth();
  }
}

export const marketService = new MarketService();

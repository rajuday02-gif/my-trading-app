import type { BrokerProviderName, IndexQuote, InstrumentSearchResult, OptionChainRow, ProviderHealth, StockQuote } from "@/lib/types";

export interface MarketDataProvider {
  readonly name: BrokerProviderName;
  health(): ProviderHealth;
  getIndexQuotes(): Promise<IndexQuote[]>;
  getStockQuote(symbol: string, exchange?: "NSE" | "BSE"): Promise<StockQuote>;
  searchInstruments(query: string): Promise<InstrumentSearchResult[]>;
  getOptionChain(symbol: string, expiry?: string): Promise<OptionChainRow[]>;
}

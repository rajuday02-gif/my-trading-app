export type Exchange = "NSE" | "BSE";
export type BrokerProviderName = "angel-one" | "zerodha" | "fyers";
export type Signal = "STRONG BUY" | "BUY" | "HOLD" | "SELL" | "STRONG SELL";
export type Sentiment = "Bullish" | "Bearish" | "Neutral";

export interface ProviderHealth {
  provider: BrokerProviderName;
  configured: boolean;
  baseUrl: string;
  lastCheckedAt: string;
}

export interface IndexQuote {
  symbol: "NIFTY" | "BANKNIFTY" | "FINNIFTY" | "INDIA VIX";
  providerSymbol: string;
  exchange: Exchange;
  ltp: number;
  change: number;
  changePercent: number;
  volume?: number;
  updatedAt: string;
  provider: BrokerProviderName;
}

export interface StockQuote {
  symbol: string;
  exchange: Exchange;
  ltp: number;
  dayHigh: number;
  dayLow: number;
  open?: number;
  previousClose?: number;
  volume: number;
  deliveryPercent?: number;
  vwap?: number;
  marketCap?: number;
  updatedAt: string;
  provider: BrokerProviderName;
}

export interface InstrumentSearchResult {
  symbol: string;
  exchange: Exchange;
  name: string;
  token?: string;
  lotSize?: number;
  tickSize?: number;
  provider: BrokerProviderName;
}

export interface InstitutionalFlowRecord {
  tradeDate: string;
  fiiBuy: number;
  fiiSell: number;
  fiiNet: number;
  diiBuy: number;
  diiSell: number;
  diiNet: number;
  source: string;
}

export interface OptionChainRow {
  symbol: string;
  expiry: string;
  strike: number;
  ceOi: number;
  peOi: number;
  ceChangeOi: number;
  peChangeOi: number;
  ceIv?: number;
  peIv?: number;
  underlyingValue?: number;
}

export interface OptionIntelligence {
  symbol: string;
  expiry: string;
  totalCeOi: number;
  totalPeOi: number;
  totalChangeInOi: number;
  pcr: number;
  averageIv: number | null;
  maxPain: number | null;
  rows: OptionChainRow[];
  updatedAt: string;
}

export interface NewsItem {
  title: string;
  url?: string;
  source?: string;
  category: "Earnings News" | "Corporate News" | "Economic News" | "RBI News" | "SEBI News";
  publishedAt?: string;
  summary?: string;
}

export interface SentimentResult extends NewsItem {
  sentiment: Sentiment;
  score: number;
  rationale: string;
}

export interface TechnicalSnapshot {
  rsi?: number;
  macd?: number;
  adx?: number;
  ema20?: number;
  ema50?: number;
  ema200?: number;
  supertrend?: "Bullish" | "Bearish" | "Neutral";
}

export interface SignalInput {
  quote: StockQuote;
  institutional?: InstitutionalFlowRecord;
  options?: OptionIntelligence;
  technical?: TechnicalSnapshot;
  sentiment?: SentimentResult[];
}

export interface AISignal {
  symbol: string;
  signal: Signal;
  confidence: number;
  compositeScore: number;
  componentScores: Record<string, number>;
  reasons: string[];
  risk: {
    entryPrice: number;
    stopLoss: number;
    target1: number;
    target2: number;
    riskRewardRatio: string;
  };
  generatedAt: string;
}

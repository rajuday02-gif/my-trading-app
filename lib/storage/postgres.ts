import { Pool } from "pg";
import { appConfig } from "@/lib/config";
import { ServiceError } from "@/lib/errors/service-error";
import type { AISignal, IndexQuote, InstitutionalFlowRecord, OptionIntelligence, SentimentResult, StockQuote } from "@/lib/types";

let pool: Pool | null = null;

export function getPool() {
  if (!appConfig.databaseUrl) throw new ServiceError("DATABASE_URL is not configured for PostgreSQL storage.", 503);
  if (!pool) pool = new Pool({ connectionString: appConfig.databaseUrl, max: 10, idleTimeoutMillis: 30_000 });
  return pool;
}

export class PostgresStorage {
  async saveIndexQuotes(quotes: IndexQuote[]) {
    const db = getPool();
    await Promise.all(quotes.map((quote) => db.query(
      `insert into index_quotes(symbol, provider_symbol, exchange, ltp, change, change_percent, volume, provider, updated_at)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9)
       on conflict(symbol, provider) do update set ltp=$4, change=$5, change_percent=$6, volume=$7, updated_at=$9`,
      [quote.symbol, quote.providerSymbol, quote.exchange, quote.ltp, quote.change, quote.changePercent, quote.volume ?? null, quote.provider, quote.updatedAt]
    )));
  }

  async saveStockQuote(quote: StockQuote) {
    await getPool().query(
      `insert into stock_quotes(symbol, exchange, ltp, day_high, day_low, open, previous_close, volume, delivery_percent, vwap, market_cap, provider, updated_at)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [quote.symbol, quote.exchange, quote.ltp, quote.dayHigh, quote.dayLow, quote.open ?? null, quote.previousClose ?? null, quote.volume, quote.deliveryPercent ?? null, quote.vwap ?? null, quote.marketCap ?? null, quote.provider, quote.updatedAt]
    );
  }

  async saveInstitutionalFlow(flow: InstitutionalFlowRecord) {
    await getPool().query(
      `insert into institutional_flows(trade_date, fii_buy, fii_sell, fii_net, dii_buy, dii_sell, dii_net, source)
       values($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict(trade_date) do update set fii_buy=$2, fii_sell=$3, fii_net=$4, dii_buy=$5, dii_sell=$6, dii_net=$7, source=$8`,
      [flow.tradeDate, flow.fiiBuy, flow.fiiSell, flow.fiiNet, flow.diiBuy, flow.diiSell, flow.diiNet, flow.source]
    );
  }

  async saveOptionIntelligence(options: OptionIntelligence) {
    await getPool().query(
      `insert into option_intelligence(symbol, expiry, total_ce_oi, total_pe_oi, total_change_oi, pcr, average_iv, max_pain, payload, updated_at)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [options.symbol, options.expiry || null, options.totalCeOi, options.totalPeOi, options.totalChangeInOi, options.pcr, options.averageIv, options.maxPain, JSON.stringify(options.rows), options.updatedAt]
    );
  }

  async saveSentiment(results: SentimentResult[]) {
    const db = getPool();
    await Promise.all(results.map((item) => db.query(
      `insert into news_sentiment(title, url, source, category, sentiment, score, rationale, published_at)
       values($1,$2,$3,$4,$5,$6,$7,$8)`,
      [item.title, item.url ?? null, item.source ?? null, item.category, item.sentiment, item.score, item.rationale, item.publishedAt ?? null]
    )));
  }

  async saveSignal(signal: AISignal) {
    await getPool().query(
      `insert into ai_signals(symbol, signal, confidence, composite_score, component_scores, reasons, entry_price, stop_loss, target1, target2, rr_ratio, generated_at)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [signal.symbol, signal.signal, signal.confidence, signal.compositeScore, JSON.stringify(signal.componentScores), signal.reasons, signal.risk.entryPrice, signal.risk.stopLoss, signal.risk.target1, signal.risk.target2, signal.risk.riskRewardRatio, signal.generatedAt]
    );
  }
}

export const postgresStorage = new PostgresStorage();

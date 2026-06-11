import { fiiDiiService } from "@/lib/services/fii-dii-service";
import { marketService } from "@/lib/services/market-service";
import { newsSentimentService } from "@/lib/services/news-sentiment-service";
import { oiPcrService } from "@/lib/services/oi-pcr-engine";
import { postgresStorage } from "@/lib/storage/postgres";

export type CronJobName = "indices" | "fii-dii" | "news-sentiment" | "options";

export async function runCronJob(job: CronJobName, params: Record<string, string | undefined> = {}) {
  if (job === "indices") {
    const quotes = await marketService.getLiveIndices();
    await postgresStorage.saveIndexQuotes(quotes);
    return { job, saved: quotes.length };
  }
  if (job === "fii-dii") {
    const flow = await fiiDiiService.ingestLatest();
    await postgresStorage.saveInstitutionalFlow(flow);
    return { job, saved: 1, tradeDate: flow.tradeDate };
  }
  if (job === "news-sentiment") {
    const sentiment = await newsSentimentService.fetchAndAnalyze();
    await postgresStorage.saveSentiment(sentiment);
    return { job, saved: sentiment.length };
  }
  const symbol = params.symbol ?? "NSE:NIFTY50-INDEX";
  const expiry = params.expiry ?? "";
  const options = await oiPcrService.getOptionIntelligence(symbol, expiry);
  await postgresStorage.saveOptionIntelligence(options);
  return { job, saved: options.rows.length, symbol, expiry };
}

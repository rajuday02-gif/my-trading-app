import { NextRequest, NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors/service-error";
import { aiSignalEngine } from "@/lib/services/ai-signal-engine";
import { fiiDiiService } from "@/lib/services/fii-dii-service";
import { marketService } from "@/lib/services/market-service";
import { newsSentimentService } from "@/lib/services/news-sentiment-service";
import { oiPcrService } from "@/lib/services/oi-pcr-engine";
import { technicalService } from "@/lib/services/technical-service";

export async function GET(request: NextRequest) {
  try {
    const symbol = request.nextUrl.searchParams.get("symbol") ?? "RELIANCE";
    const quote = await marketService.getStockQuote(symbol);
    const [institutional, options, sentiment, technical] = await Promise.allSettled([
      fiiDiiService.ingestLatest(),
      oiPcrService.getOptionIntelligence(`NSE:${symbol}-EQ`),
      newsSentimentService.fetchAndAnalyze(),
      technicalService.calculateFromStoredCandles(symbol)
    ]);
    const signal = aiSignalEngine.generate({
      quote,
      institutional: institutional.status === "fulfilled" ? institutional.value : undefined,
      options: options.status === "fulfilled" ? options.value : undefined,
      sentiment: sentiment.status === "fulfilled" ? sentiment.value : undefined,
      technical: technical.status === "fulfilled" ? technical.value : undefined
    });
    return NextResponse.json({ signal });
  } catch (error) {
    const response = toErrorResponse(error);
    return NextResponse.json(response, { status: response.status });
  }
}

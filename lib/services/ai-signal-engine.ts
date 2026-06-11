import type { AISignal, Signal, SignalInput } from "@/lib/types";
import { technicalService } from "./technical-service";

export const intelligenceWeights = {
  fiiDii: 20,
  oi: 20,
  pcr: 10,
  volume: 15,
  technical: 20,
  news: 15
};

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function signalFromScore(score: number): Signal {
  if (score >= 85) return "STRONG BUY";
  if (score >= 70) return "BUY";
  if (score >= 45) return "HOLD";
  if (score >= 30) return "SELL";
  return "STRONG SELL";
}

export function detectOiStructure(priceChange: number, oiChange: number) {
  if (priceChange > 0 && oiChange > 0) return "Long Build-up";
  if (priceChange < 0 && oiChange > 0) return "Short Build-up";
  if (priceChange < 0 && oiChange < 0) return "Long Unwinding";
  return "Short Covering";
}

export class AiSignalEngine {
  generate(input: SignalInput): AISignal {
    const quote = input.quote;
    const priceChange = quote.previousClose ? ((quote.ltp - quote.previousClose) / quote.previousClose) * 100 : 0;
    const institutionalNet = (input.institutional?.fiiNet ?? 0) + (input.institutional?.diiNet ?? 0);
    const institutionalScore = clamp(50 + institutionalNet / 100);
    const oiScore = clamp(50 + (input.options?.totalChangeInOi ?? 0) / 100000);
    const pcr = input.options?.pcr ?? 1;
    const pcrScore = clamp(pcr >= 0.8 && pcr <= 1.3 ? 75 : pcr > 1.3 ? 45 : 35);
    const volumeScore = clamp(quote.volume > 0 ? 65 : 0);
    const technicalScore = clamp(((input.technical?.rsi ?? 50) + (input.technical?.adx ?? 20) + (input.technical?.supertrend === "Bullish" ? 80 : input.technical?.supertrend === "Bearish" ? 25 : 50)) / 3);
    const newsScore = clamp(input.sentiment?.length ? 50 + input.sentiment.reduce((sum, item) => sum + item.score, 0) / input.sentiment.length / 2 : 50);

    const componentScores = { fiiDii: institutionalScore, oi: oiScore, pcr: pcrScore, volume: volumeScore, technical: technicalScore, news: newsScore };
    const compositeScore = clamp(Object.entries(componentScores).reduce((sum, [key, value]) => sum + value * intelligenceWeights[key as keyof typeof intelligenceWeights], 0) / 100);
    const signal = signalFromScore(compositeScore);
    const oiStructure = detectOiStructure(priceChange, input.options?.totalChangeInOi ?? 0);
    const risk = technicalService.deriveBasicRiskLevels(quote, compositeScore);

    return {
      symbol: quote.symbol,
      signal,
      confidence: clamp(compositeScore + 8),
      compositeScore,
      componentScores,
      reasons: [
        institutionalNet > 0 ? "Positive FII/DII net flow" : "Weak or unavailable institutional flow",
        `PCR ${pcr.toFixed(2)}`,
        oiStructure,
        newsScore >= 55 ? "Positive Gemini news sentiment" : "Neutral or weak Gemini news sentiment",
        volumeScore > 0 ? "Live volume available" : "Volume unavailable"
      ],
      risk,
      generatedAt: new Date().toISOString()
    };
  }
}

export const aiSignalEngine = new AiSignalEngine();

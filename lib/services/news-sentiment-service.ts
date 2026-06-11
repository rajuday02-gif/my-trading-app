import { appConfig } from "@/lib/config";
import { ServiceError } from "@/lib/errors/service-error";
import { fetchJson } from "@/lib/providers/http";
import type { NewsItem, SentimentResult } from "@/lib/types";

function classifyCategory(title: string): NewsItem["category"] {
  const text = title.toLowerCase();
  if (text.includes("rbi") || text.includes("repo") || text.includes("monetary")) return "RBI News";
  if (text.includes("sebi") || text.includes("regulator")) return "SEBI News";
  if (text.includes("gdp") || text.includes("inflation") || text.includes("economy")) return "Economic News";
  if (text.includes("profit") || text.includes("earnings") || text.includes("quarter")) return "Earnings News";
  return "Corporate News";
}

export class NewsSentimentService {
  async fetchNews(): Promise<NewsItem[]> {
    if (!appConfig.newsFeedUrl) throw new ServiceError("NEWS_FEED_URL is not configured for real news ingestion.", 503);
    const payload = await fetchJson<Array<{ title: string; url?: string; source?: string; publishedAt?: string; summary?: string; category?: NewsItem["category"] }>>(appConfig.newsFeedUrl);
    return payload.map((item) => ({ ...item, category: item.category ?? classifyCategory(item.title) }));
  }

  async analyze(items: NewsItem[]): Promise<SentimentResult[]> {
    if (!appConfig.geminiApiKey) throw new ServiceError("GEMINI_API_KEY is not configured for news sentiment analysis.", 503);
    if (!items.length) return [];

    const prompt = `Return strict JSON only. Analyze Indian stock-market news sentiment. For each item return title, category, sentiment (Bullish/Bearish/Neutral), score (-100 to 100), rationale. Items: ${JSON.stringify(items)}`;
    const response = await fetchJson<{ candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }>(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${appConfig.geminiApiKey}`, {
      method: "POST",
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } })
    });
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new ServiceError("Gemini returned an empty sentiment response", 502, response);
    const parsed = JSON.parse(text) as SentimentResult[];
    return parsed.map((item) => ({ ...item, score: Math.max(-100, Math.min(100, Number(item.score))) }));
  }

  async fetchAndAnalyze() {
    return this.analyze(await this.fetchNews());
  }
}

export const newsSentimentService = new NewsSentimentService();

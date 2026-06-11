import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors/service-error";
import { newsSentimentService } from "@/lib/services/news-sentiment-service";

export async function GET() {
  try {
    return NextResponse.json({ sentiment: await newsSentimentService.fetchAndAnalyze(), scoreRange: [-100, 100] });
  } catch (error) {
    const response = toErrorResponse(error);
    return NextResponse.json(response, { status: response.status });
  }
}

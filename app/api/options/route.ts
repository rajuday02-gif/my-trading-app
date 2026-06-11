import { NextRequest, NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors/service-error";
import { oiPcrService } from "@/lib/services/oi-pcr-engine";

export async function GET(request: NextRequest) {
  try {
    const symbol = request.nextUrl.searchParams.get("symbol") ?? "NSE:NIFTY50-INDEX";
    const expiry = request.nextUrl.searchParams.get("expiry") ?? "";
    return NextResponse.json(await oiPcrService.getOptionIntelligence(symbol, expiry));
  } catch (error) {
    const response = toErrorResponse(error);
    return NextResponse.json(response, { status: response.status });
  }
}

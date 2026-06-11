import { NextRequest, NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors/service-error";
import { marketService } from "@/lib/services/market-service";
import type { BrokerProviderName } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") ?? "";
    const provider = request.nextUrl.searchParams.get("provider") as BrokerProviderName | null;
    return NextResponse.json(await marketService.searchStocks(q, provider ?? undefined));
  } catch (error) {
    const response = toErrorResponse(error);
    return NextResponse.json(response, { status: response.status });
  }
}

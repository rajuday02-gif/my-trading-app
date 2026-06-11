import { NextRequest, NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors/service-error";
import { appConfig } from "@/lib/config";
import { marketService } from "@/lib/services/market-service";
import type { BrokerProviderName } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const provider = request.nextUrl.searchParams.get("provider") as BrokerProviderName | null;
    const indices = await marketService.getLiveIndices(provider ?? undefined);
    return NextResponse.json({ indices, providerHealth: marketService.getProviderHealth(), websocket: `ws://localhost:${appConfig.websocketPort}` });
  } catch (error) {
    const response = toErrorResponse(error);
    return NextResponse.json(response, { status: response.status });
  }
}

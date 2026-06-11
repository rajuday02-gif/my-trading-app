import { NextResponse } from "next/server";
import { marketService } from "@/lib/services/market-service";

export async function GET() {
  return NextResponse.json({ providers: marketService.getProviderHealth(), at: new Date().toISOString() });
}

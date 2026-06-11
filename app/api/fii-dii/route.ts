import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors/service-error";
import { fiiDiiService } from "@/lib/services/fii-dii-service";

export async function GET() {
  try {
    return NextResponse.json(await fiiDiiService.ingestLatest());
  } catch (error) {
    const response = toErrorResponse(error);
    return NextResponse.json(response, { status: response.status });
  }
}

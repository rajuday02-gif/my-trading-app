import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { providerConfig } from "@/lib/config";

const schema = z.object({ broker: z.enum(["angel-one", "zerodha", "fyers"]), redirectUri: z.string().url() });

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  if (body.broker === "zerodha") {
    return NextResponse.json({ broker: body.broker, authUrl: `https://kite.zerodha.com/connect/login?v=3&api_key=${providerConfig.zerodha.apiKey ?? ""}`, status: "oauth-ready" });
  }
  if (body.broker === "fyers") {
    const url = new URL("https://api-t1.fyers.in/api/v3/generate-authcode");
    url.searchParams.set("client_id", providerConfig.fyers.clientId ?? "");
    url.searchParams.set("redirect_uri", body.redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("state", "marketbrain");
    return NextResponse.json({ broker: body.broker, authUrl: url.toString(), status: "oauth-ready" });
  }
  return NextResponse.json({ broker: body.broker, status: "token-login-required", message: "Angel One SmartAPI uses JWT/feed-token generation after client-code authentication; configure server-side SmartAPI credentials for live access." });
}

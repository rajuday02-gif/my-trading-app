import type { BrokerProviderName } from "./types";

export const providerConfig = {
  "angel-one": {
    name: "angel-one" as const,
    baseUrl: process.env.ANGEL_ONE_BASE_URL ?? "https://apiconnect.angelone.in",
    apiKey: process.env.ANGEL_ONE_API_KEY,
    clientCode: process.env.ANGEL_ONE_CLIENT_CODE,
    accessToken: process.env.ANGEL_ONE_ACCESS_TOKEN,
    feedToken: process.env.ANGEL_ONE_FEED_TOKEN
  },
  zerodha: {
    name: "zerodha" as const,
    baseUrl: process.env.ZERODHA_BASE_URL ?? "https://api.kite.trade",
    apiKey: process.env.ZERODHA_API_KEY,
    accessToken: process.env.ZERODHA_ACCESS_TOKEN
  },
  fyers: {
    name: "fyers" as const,
    baseUrl: process.env.FYERS_BASE_URL ?? "https://api-t1.fyers.in",
    clientId: process.env.FYERS_CLIENT_ID,
    accessToken: process.env.FYERS_ACCESS_TOKEN
  }
};

export const appConfig = {
  primaryProvider: (process.env.MARKET_DATA_PROVIDER ?? "zerodha") as BrokerProviderName,
  databaseUrl: process.env.DATABASE_URL,
  geminiApiKey: process.env.GEMINI_API_KEY,
  newsFeedUrl: process.env.NEWS_FEED_URL,
  fiiDiiUrl: process.env.FII_DII_SOURCE_URL ?? "https://www.nseindia.com/api/fiidiiTradeReact",
  cronSecret: process.env.CRON_SECRET,
  websocketPort: Number(process.env.WS_PORT ?? 8081),
  refreshIntervalMs: Number(process.env.MARKET_REFRESH_INTERVAL_MS ?? 3000)
};

export function isProviderConfigured(provider: BrokerProviderName) {
  if (provider === "angel-one") {
    const config = providerConfig["angel-one"];
    return Boolean(config.apiKey && config.clientCode && config.accessToken);
  }
  if (provider === "zerodha") {
    const config = providerConfig.zerodha;
    return Boolean(config.apiKey && config.accessToken);
  }
  const config = providerConfig.fyers;
  return Boolean(config.clientId && config.accessToken);
}

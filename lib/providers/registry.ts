import { appConfig, isProviderConfigured } from "@/lib/config";
import type { BrokerProviderName, ProviderHealth } from "@/lib/types";
import { AngelOneProvider } from "./angel-one";
import { FyersProvider } from "./fyers";
import type { MarketDataProvider } from "./market-data-provider";
import { ZerodhaProvider } from "./zerodha";

const providers: Record<BrokerProviderName, MarketDataProvider> = {
  "angel-one": new AngelOneProvider(),
  zerodha: new ZerodhaProvider(),
  fyers: new FyersProvider()
};

export function getProvider(name: BrokerProviderName = appConfig.primaryProvider): MarketDataProvider {
  return providers[name];
}

export function getConfiguredProvider(preferred: BrokerProviderName = appConfig.primaryProvider): MarketDataProvider {
  if (isProviderConfigured(preferred)) return providers[preferred];
  const fallback = (Object.keys(providers) as BrokerProviderName[]).find(isProviderConfigured);
  return providers[fallback ?? preferred];
}

export function providerHealth(): ProviderHealth[] {
  return Object.values(providers).map((provider) => provider.health());
}

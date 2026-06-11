import { PlugZap } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { marketService } from "@/lib/services/market-service";
export const metadata = { title: "Broker Connect" };
const brokers = [{ id: "angel-one", label: "Angel One SmartAPI" }, { id: "zerodha", label: "Zerodha Kite Connect" }, { id: "fyers", label: "Fyers API" }];
export default function BrokerPage() { const health = marketService.getProviderHealth(); return <div className="space-y-6"><h1 className="text-3xl font-black">Broker Connect</h1><p className="text-muted-foreground">OAuth/token-ready broker connection UI for live market data, holdings, positions, margins, and order bridge integrations.</p><div className="grid gap-4 md:grid-cols-3">{brokers.map(b => { const provider = health.find((item)=>item.provider===b.id); return <Card key={b.id}><PlugZap className="h-8 w-8 text-primary"/><CardTitle className="mt-4">{b.label}</CardTitle><p className="mt-3 text-sm text-muted-foreground">Secure credential flow, token refresh, profile scopes, and read-only portfolio sync.</p><p className="mt-3 text-xs text-muted-foreground">Base URL: {provider?.baseUrl}</p><Button className="mt-5 w-full">{provider?.configured ? "Reconnect" : "Configure"} {b.label}</Button></Card>; })}</div></div>; }

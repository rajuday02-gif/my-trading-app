import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MetricCard } from "@/components/market/metric-card";
import { SignalTable } from "@/components/market/signal-table";
import { BreadthHeatmap, PriceChart } from "@/components/market/charts";
import { marketService } from "@/lib/services/market-service";

export const metadata = { title: "Dashboard" };
export default async function DashboardPage() {
  const result = await marketService.getLiveIndices().then((indices) => ({ indices, error: null })).catch((error) => ({ indices: [], error: error instanceof Error ? error.message : String(error) }));
  return <div className="space-y-6"><div><h1 className="text-3xl font-black">Live Command Dashboard</h1><p className="text-muted-foreground">Real index cards, provider health, service-backed search, heatmaps, and AI signal tape.</p></div>{result.error && <Card className="border-warning/30 bg-warning/10"><CardTitle>Live market feed unavailable</CardTitle><p className="mt-3 text-sm text-muted-foreground">{result.error}</p></Card>}<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{result.indices.map((i) => <MetricCard key={i.symbol} label={i.symbol} value={i.ltp} change={i.change} pct={Number(i.changePercent.toFixed(2))} />)}</div><Card><CardTitle>Stock Search</CardTitle><Input className="mt-4" placeholder="Search NSE and BSE stocks through the configured broker provider..." /><p className="mt-3 text-xs text-muted-foreground">Search is served by /api/stocks?q= and requires Angel One/Zerodha/Fyers credentials.</p></Card><div className="grid gap-6 xl:grid-cols-[1fr_.8fr]"><Card><CardTitle>Intraday Price + Volume</CardTitle><PriceChart data={[]} /></Card><Card><CardTitle>Sector Breadth Heatmap</CardTitle><BreadthHeatmap sectors={[]} /></Card></div><SignalTable signals={[]} /></div>;
}

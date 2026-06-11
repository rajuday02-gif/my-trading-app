import { SignalTable } from "@/components/market/signal-table";
import { Card, CardTitle } from "@/components/ui/card";
export const metadata = { title: "Watchlist" };
export default function WatchlistPage() { return <div className="space-y-6"><h1 className="text-3xl font-black">Watchlist</h1><p className="text-muted-foreground">Watchlist rows are loaded from PostgreSQL and enriched by live services.</p><Card><CardTitle>Storage-backed watchlist</CardTitle><p className="mt-4 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">Connect PostgreSQL and authenticated users to persist watchlist symbols. V2 renders only persisted watchlist data.</p></Card><SignalTable signals={[]} /></div>; }

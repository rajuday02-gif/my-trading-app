import Link from "next/link";
import { Activity, BarChart3, Bell, BrainCircuit, Briefcase, Building2, CandlestickChart, Gauge, Home, Newspaper, PlugZap, Search, Settings, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const nav = [
  ["Home", "/", Home], ["Dashboard", "/dashboard", Gauge], ["Stock Analysis", "/stock-analysis", CandlestickChart], ["FII DII", "/fii-dii", Building2], ["News", "/news-sentiment", Newspaper], ["Signals", "/signals", Activity], ["Watchlist", "/watchlist", Star], ["Portfolio", "/portfolio", Briefcase], ["Options", "/options-intelligence", BarChart3], ["Broker", "/broker-connect", PlugZap], ["Settings", "/settings", Settings]
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-aurora">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-border bg-background/90 p-4 backdrop-blur-xl lg:block">
        <Link href="/" className="mb-6 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/10 p-3">
          <BrainCircuit className="h-8 w-8 text-primary" />
          <div><p className="font-black tracking-widest">MARKET BRAIN</p><p className="text-xs text-muted-foreground">marketbrain.co.in</p></div>
        </Link>
        <nav className="space-y-1">
          {nav.map(([label, href, Icon]) => <Link key={href} href={href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"><Icon className="h-4 w-4" />{label}</Link>)}
        </nav>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-border bg-background/75 backdrop-blur-xl">
          <div className="flex items-center gap-3 px-4 py-3 lg:px-6">
            <Link href="/" className="flex items-center gap-2 lg:hidden"><BrainCircuit className="text-primary" /><span className="font-black">MARKET BRAIN</span></Link>
            <div className="hidden max-w-xl flex-1 items-center gap-2 lg:flex"><Search className="h-4 w-4 text-muted-foreground" /><Input placeholder="Search NSE / BSE stocks, e.g. RELIANCE, HDFCBANK, NIFTY..." /></div>
            <div className="ml-auto flex items-center gap-2"><Button variant="outline" className="hidden sm:inline-flex">Live Feed</Button><Button variant="ghost"><Bell className="h-4 w-4" /></Button></div>
          </div>
        </header>
        <main className="data-grid bg-grid px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

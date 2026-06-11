import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function MetricCard({ label, value, change, pct, sub }: { label: string; value: string | number; change: number; pct?: number; sub?: string }) {
  const up = change >= 0;
  return <Card className="p-4"><div className="flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</p>{up ? <ArrowUpRight className="h-4 w-4 text-positive" /> : <ArrowDownRight className="h-4 w-4 text-negative" />}</div><p className="number-ticker mt-3 text-2xl font-black">{typeof value === "number" ? value.toLocaleString("en-IN") : value}</p><p className={cn("mt-1 text-sm font-semibold", up ? "text-positive" : "text-negative")}>{up ? "+" : ""}{change.toLocaleString("en-IN")} {pct !== undefined && `(${pct}%)`}</p>{sub && <p className="mt-2 text-xs text-muted-foreground">{sub}</p>}</Card>;
}

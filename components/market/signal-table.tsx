import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { signalTone } from "@/lib/utils";
import type { AISignal } from "@/lib/types";

export function SignalTable({ signals }: { signals: AISignal[] }) {
  return <Card><CardTitle>AI Signals</CardTitle>{signals.length ? <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[720px] text-sm"><thead className="text-left text-xs uppercase tracking-widest text-muted-foreground"><tr><th className="py-3">Stock</th><th>Signal</th><th>Confidence</th><th>Composite</th><th>Technical</th><th>News</th><th>Institutional</th></tr></thead><tbody>{signals.map((row) => <tr key={`${row.symbol}-${row.generatedAt}`} className="border-t border-border"><td className="py-4 font-bold">{row.symbol}</td><td><Badge className={signalTone(row.signal)}>{row.signal}</Badge></td><td className="font-bold">{row.confidence}%</td><td>{row.compositeScore}</td><td>{row.componentScores.technical}</td><td>{row.componentScores.news}</td><td>{row.componentScores.fiiDii}</td></tr>)}</tbody></table></div> : <p className="mt-4 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">No AI signals are shown until live quote, FII/DII, options, news, and technical services are configured.</p>}</Card>;
}

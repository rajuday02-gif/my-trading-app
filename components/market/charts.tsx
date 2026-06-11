"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { OptionChainRow } from "@/lib/types";

export function PriceChart({ data }: { data: Array<{ time: string; price: number }> }) {
  if (!data.length) return <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">Live candle history will render after PostgreSQL candle ingestion is configured.</div>;
  return <div className="h-72"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data}><defs><linearGradient id="price" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.45}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.15)"/><XAxis dataKey="time" stroke="#94a3b8" fontSize={11}/><YAxis stroke="#94a3b8" fontSize={11}/><Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }}/><Area type="monotone" dataKey="price" stroke="#10b981" strokeWidth={2} fill="url(#price)"/></AreaChart></ResponsiveContainer></div>;
}

export function BreadthHeatmap({ sectors }: { sectors: Array<{ sector: string; adv: number; dec: number; score: number }> }) {
  if (!sectors.length) return <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">Sector breadth requires a configured market breadth ingestion job.</div>;
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{sectors.map((item) => <div key={item.sector} className="rounded-xl border border-border p-4" style={{ background: `rgba(${item.score > 55 ? "16,185,129" : item.score < 50 ? "239,68,68" : "245,158,11"}, ${0.12 + item.score / 500})` }}><p className="font-bold">{item.sector}</p><p className="mt-2 text-sm text-muted-foreground">Adv {item.adv} / Dec {item.dec}</p><p className="mt-3 text-2xl font-black">{item.score}</p></div>)}</div>;
}

export function OptionsOiChart({ rows }: { rows: OptionChainRow[] }) {
  if (!rows.length) return <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">Option chain OI will render after a provider with option-chain access is configured.</div>;
  return <div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={rows}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.15)"/><XAxis dataKey="strike" stroke="#94a3b8"/><YAxis stroke="#94a3b8"/><Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }}/><Bar dataKey="ceOi" fill="#ef4444" radius={[4,4,0,0]}/><Bar dataKey="peOi" fill="#10b981" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>;
}

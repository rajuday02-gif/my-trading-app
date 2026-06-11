import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCr(value: number) {
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr`;
}

export function signalTone(signal: string) {
  if (signal.includes("BUY")) return "text-positive bg-positive/10 border-positive/30";
  if (signal.includes("SELL")) return "text-negative bg-negative/10 border-negative/30";
  return "text-warning bg-warning/10 border-warning/30";
}

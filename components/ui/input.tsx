import * as React from "react";
import { cn } from "@/lib/utils";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("h-11 w-full rounded-lg border border-input bg-background/60 px-3 text-sm outline-none ring-primary/30 placeholder:text-muted-foreground focus:ring-4", props.className)} />;
}

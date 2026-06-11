import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/market/app-shell";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL("https://marketbrain.co.in"),
  title: {
    default: "MARKET BRAIN — AI Indian Stock Market Intelligence",
    template: "%s | MARKET BRAIN"
  },
  description: "AI-powered institutional intelligence for Indian traders and investors with FII/DII, OI, PCR, technicals, sentiment, and signals.",
  openGraph: {
    title: "MARKET BRAIN",
    description: "Institutional AI stock market intelligence for India.",
    url: "https://marketbrain.co.in",
    siteName: "MARKET BRAIN",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} min-h-screen bg-background font-sans`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

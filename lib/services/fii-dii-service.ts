import { appConfig } from "@/lib/config";
import { ServiceError } from "@/lib/errors/service-error";
import type { InstitutionalFlowRecord } from "@/lib/types";
import { fetchJson, numberFrom } from "@/lib/providers/http";

type NseFiiDiiRow = { category?: string; date?: string; buyValue?: string; sellValue?: string; netValue?: string };

function parseNseRows(rows: NseFiiDiiRow[]): InstitutionalFlowRecord {
  const fii = rows.find((row) => row.category?.toUpperCase().includes("FII"));
  const dii = rows.find((row) => row.category?.toUpperCase().includes("DII"));
  if (!fii || !dii) throw new ServiceError("FII/DII source did not contain both FII and DII rows", 502, rows);
  return {
    tradeDate: fii.date ?? new Date().toISOString().slice(0, 10),
    fiiBuy: numberFrom(String(fii.buyValue).replace(/,/g, "")),
    fiiSell: numberFrom(String(fii.sellValue).replace(/,/g, "")),
    fiiNet: numberFrom(String(fii.netValue).replace(/,/g, "")),
    diiBuy: numberFrom(String(dii.buyValue).replace(/,/g, "")),
    diiSell: numberFrom(String(dii.sellValue).replace(/,/g, "")),
    diiNet: numberFrom(String(dii.netValue).replace(/,/g, "")),
    source: appConfig.fiiDiiUrl
  };
}

export class FiiDiiService {
  async ingestLatest(): Promise<InstitutionalFlowRecord> {
    const payload = await fetchJson<{ data?: NseFiiDiiRow[] } | NseFiiDiiRow[]>(appConfig.fiiDiiUrl, { headers: { referer: "https://www.nseindia.com/" } });
    const rows = Array.isArray(payload) ? payload : payload.data ?? [];
    return parseNseRows(rows);
  }
}

export const fiiDiiService = new FiiDiiService();

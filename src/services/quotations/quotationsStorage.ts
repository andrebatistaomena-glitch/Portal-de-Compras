import type { QuotationMapData } from "@/types/quotation";

export const MANUAL_QUOTATIONS_STORAGE_KEY = "certa_procurement_quotations_manual_v1";
const STORAGE_KEY = MANUAL_QUOTATIONS_STORAGE_KEY;

export function loadManualQuotations(): QuotationMapData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QuotationMapData[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveManualQuotations(maps: QuotationMapData[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(maps));
}

export function appendManualQuotation(map: QuotationMapData): QuotationMapData[] {
  const cur = loadManualQuotations();
  const next = [map, ...cur];
  saveManualQuotations(next);
  return next;
}

export function updateManualQuotation(updated: QuotationMapData): QuotationMapData[] {
  const cur = loadManualQuotations();
  const idx = cur.findIndex((m) => m.id === updated.id);
  if (idx < 0) {
    const next = [updated, ...cur];
    saveManualQuotations(next);
    return next;
  }
  const next = [...cur];
  next[idx] = updated;
  saveManualQuotations(next);
  return next;
}

export function removeManualQuotation(id: string): QuotationMapData[] {
  const next = loadManualQuotations().filter((m) => m.id !== id);
  saveManualQuotations(next);
  return next;
}

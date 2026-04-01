import type { QuotationMapData } from "@/types/quotation";

async function parseJsonError(res: Response): Promise<string> {
  try {
    const j = (await res.json()) as { error?: string };
    return j.error ?? res.statusText;
  } catch {
    return res.statusText;
  }
}

export async function fetchQuotationMaps(): Promise<QuotationMapData[]> {
  const res = await fetch("/api/quotation-maps", { credentials: "include" });
  if (res.status === 401) {
    throw new Error("Sessão expirada ou não autenticado. Inicie sessão novamente.");
  }
  if (!res.ok) throw new Error(await parseJsonError(res));
  const data = (await res.json()) as unknown;
  return Array.isArray(data) ? (data as QuotationMapData[]) : [];
}

export async function saveQuotationMap(map: QuotationMapData): Promise<void> {
  const res = await fetch("/api/quotation-maps", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(map),
  });
  if (res.status === 401) {
    throw new Error("Sessão expirada. Inicie sessão novamente.");
  }
  if (!res.ok) throw new Error(await parseJsonError(res));
}

export async function deleteQuotationMap(id: string): Promise<void> {
  const res = await fetch(`/api/quotation-maps/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (res.status === 401) {
    throw new Error("Sessão expirada. Inicie sessão novamente.");
  }
  if (res.status === 404) return;
  if (!res.ok) throw new Error(await parseJsonError(res));
}

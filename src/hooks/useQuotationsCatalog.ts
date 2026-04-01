import { useCallback, useEffect, useMemo, useState } from "react";
import type { QuotationMapData } from "@/types/quotation";
import { showQuotationDemos } from "@/config/appEnv";
import { MOCK_QUOTATION_LIST, MOCK_QUOTATION_MAPS } from "@/mock/quotations.mock";
import {
  deleteQuotationMap,
  fetchQuotationMaps,
  saveQuotationMap,
} from "@/services/quotations/quotationsApiService";
import { quotationMapToListRow } from "@/utils/quotationManual";

export type QuotationListSource = "manual" | "mock";

export interface QuotationListEntry {
  row: ReturnType<typeof quotationMapToListRow>;
  source: QuotationListSource;
}

export function useQuotationsCatalog() {
  const demosOn = showQuotationDemos();

  const [manualMaps, setManualMaps] = useState<QuotationMapData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshFromApi = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchQuotationMaps();
      setManualMaps(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar cotações.");
      setManualMaps([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshFromApi();
  }, [refreshFromApi]);

  const demoMaps = useMemo(() => (demosOn ? MOCK_QUOTATION_MAPS : []), [demosOn]);

  const allMaps = useMemo(
    () => [...manualMaps, ...demoMaps],
    [manualMaps, demoMaps],
  );

  const listEntries: QuotationListEntry[] = useMemo(() => {
    const manualRows = manualMaps.map((m) => ({
      row: quotationMapToListRow(m),
      source: "manual" as const,
    }));
    const mockRows = demosOn
      ? MOCK_QUOTATION_LIST.map((r) => ({
          row: r,
          source: "mock" as const,
        }))
      : [];
    return [...manualRows, ...mockRows];
  }, [manualMaps, demosOn]);

  const persistAppend = useCallback(async (map: QuotationMapData) => {
    await saveQuotationMap(map);
    setManualMaps((prev) => [map, ...prev.filter((m) => m.id !== map.id)]);
  }, []);

  const persistUpdate = useCallback(async (map: QuotationMapData) => {
    await saveQuotationMap(map);
    setManualMaps((prev) => {
      const idx = prev.findIndex((m) => m.id === map.id);
      if (idx < 0) return [map, ...prev];
      const next = [...prev];
      next[idx] = map;
      return next;
    });
  }, []);

  const persistRemove = useCallback(async (id: string) => {
    await deleteQuotationMap(id);
    setManualMaps((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return {
    manualMaps,
    demoMaps,
    allMaps,
    listEntries,
    demosOn,
    useApi: true,
    loading,
    error,
    refreshFromApi,
    persistAppend,
    persistUpdate,
    persistRemove,
  };
}

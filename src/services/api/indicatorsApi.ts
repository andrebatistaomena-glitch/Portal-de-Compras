import type { IndicatorSnapshot, ReportPeriod } from "@/types/indicators";
import { apiJson } from "@/services/api/apiClient";

export async function fetchIndicators(period: ReportPeriod): Promise<IndicatorSnapshot> {
  return apiJson<IndicatorSnapshot>(
    `/api/indicators?period=${encodeURIComponent(period)}`,
  );
}

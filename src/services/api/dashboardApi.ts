import type { DashboardKpi } from "@/types/dashboard";
import { apiJson } from "@/services/api/apiClient";

export interface DashboardPayload {
  kpis: DashboardKpi[];
  requisitionsByStatus: { status: string; qty: number; fill: string }[];
  purchasesByMonth: { month: string; valor: number }[];
  alerts: { id: string; severity: string; title: string; detail: string; time: string }[];
  activityTimeline: { id: string; who: string; action: string; ref: string; when: string }[];
  suppliersTopDelays: { id: string; name: string; delays: number; avgDaysLate: number }[];
  contractsExpiringSoon: {
    id: string;
    supplier: string;
    endDate: string;
    daysLeft: number;
    value: number;
  }[];
}

export async function fetchDashboard(): Promise<DashboardPayload> {
  return apiJson<DashboardPayload>("/api/dashboard");
}

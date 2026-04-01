export interface DashboardKpi {
  id: string;
  label: string;
  value: number | string;
  hint: string;
  variant?: "default" | "danger" | "success" | "warning";
  /** `percent` — valor numérico exibido com sufixo % */
  format?: "number" | "currency" | "percent";
}

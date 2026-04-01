import type { DashboardKpi } from "@/types/dashboard";
import { formatBRL } from "@/utils/format";

function formatKpiValue(k: DashboardKpi): string {
  if (typeof k.value === "string") return k.value;
  if (k.format === "currency") return formatBRL(k.value);
  if (k.format === "percent") return `${k.value}%`;
  return new Intl.NumberFormat("pt-BR").format(k.value);
}

function cardClass(k: DashboardKpi): string {
  const base = "cp-dashMetric";
  if (k.variant === "danger") return `${base} cp-dashMetric--danger`;
  if (k.variant === "warning") return `${base} cp-dashMetric--warning`;
  if (k.variant === "success") return `${base} cp-dashMetric--success`;
  return base;
}

export function DashboardKpis({ items }: { items: DashboardKpi[] }) {
  return (
    <div className="cp-dashKpiGrid">
      {items.map((k) => (
        <article key={k.id} className={cardClass(k)}>
          <span className="cp-dashMetricLabel">{k.label}</span>
          <span className="cp-dashMetricValue">{formatKpiValue(k)}</span>
          <span className="cp-dashMetricHint">{k.hint}</span>
        </article>
      ))}
    </div>
  );
}

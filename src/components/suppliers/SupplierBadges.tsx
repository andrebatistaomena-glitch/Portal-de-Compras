import type { PerformanceTier, SupplierStatus } from "@/types/supplier";
import { labelSupplierStatus } from "@/labels/supplierLabels";

const ST: Record<SupplierStatus, string> = {
  ativo: "cp-supBadge cp-supBadge--ok",
  inativo: "cp-supBadge cp-supBadge--muted",
  em_analise: "cp-supBadge cp-supBadge--warn",
  bloqueado: "cp-supBadge cp-supBadge--bad",
};

export function SupplierStatusBadge({ status }: { status: SupplierStatus }) {
  return <span className={ST[status]}>{labelSupplierStatus(status)}</span>;
}

const PERF: Record<PerformanceTier, string> = {
  A: "cp-supPerf cp-supPerf--a",
  B: "cp-supPerf cp-supPerf--b",
  C: "cp-supPerf cp-supPerf--c",
  D: "cp-supPerf cp-supPerf--d",
};

export function PerformanceLetter({ tier }: { tier: PerformanceTier }) {
  return (
    <span className={PERF[tier]} title={`Performance ${tier}`}>
      {tier}
    </span>
  );
}

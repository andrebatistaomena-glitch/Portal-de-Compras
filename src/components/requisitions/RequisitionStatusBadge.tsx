import type { RequisitionStatus } from "@/types/requisition";
import { labelStatus } from "@/labels/requisitionLabels";

const VARIANT: Record<RequisitionStatus, string> = {
  aberta: "cp-badgeStatus cp-badgeStatus--blue",
  em_analise: "cp-badgeStatus cp-badgeStatus--violet",
  em_cotacao: "cp-badgeStatus cp-badgeStatus--amber",
  aprovada: "cp-badgeStatus cp-badgeStatus--teal",
  pedido_emitido: "cp-badgeStatus cp-badgeStatus--sky",
  aguardando_entrega: "cp-badgeStatus cp-badgeStatus--slate",
  concluida: "cp-badgeStatus cp-badgeStatus--green",
  cancelada: "cp-badgeStatus cp-badgeStatus--red",
};

export function RequisitionStatusBadge({ status }: { status: RequisitionStatus }) {
  return (
    <span className={VARIANT[status]} title={labelStatus(status)}>
      {labelStatus(status)}
    </span>
  );
}

export function UrgencyBadge({ level }: { level: "normal" | "alta" | "critica" }) {
  const map = {
    normal: { className: "cp-badgeUrg cp-badgeUrg--normal", label: "Normal" },
    alta: { className: "cp-badgeUrg cp-badgeUrg--high", label: "Alta" },
    critica: { className: "cp-badgeUrg cp-badgeUrg--crit", label: "Crítica" },
  } as const;
  const m = map[level];
  return (
    <span className={m.className} title={`Urgência: ${m.label}`}>
      {m.label}
    </span>
  );
}

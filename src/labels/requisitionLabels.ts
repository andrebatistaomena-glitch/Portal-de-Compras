import type { RequisitionStatus } from "@/types/requisition";

const STATUS_LABEL: Record<RequisitionStatus, string> = {
  aberta: "Aberta",
  em_analise: "Em análise",
  em_cotacao: "Em cotação",
  aprovada: "Aprovada",
  pedido_emitido: "Pedido emitido",
  aguardando_entrega: "Aguardando entrega",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

export function labelStatus(s: RequisitionStatus): string {
  return STATUS_LABEL[s];
}

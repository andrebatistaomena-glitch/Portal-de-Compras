import type { DeliveryStatus } from "@/types/orderFollowUp";

const STATUS_LABEL: Record<DeliveryStatus, string> = {
  no_prazo: "No prazo",
  proximo_vencimento: "Próximo do vencimento",
  atrasado: "Atrasado",
  entregue_parcial: "Entregue parcial",
  entregue: "Entregue",
};

export function labelDeliveryStatus(s: DeliveryStatus): string {
  return STATUS_LABEL[s];
}

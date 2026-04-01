import type { NotificationKind } from "@/types/notification";

const KIND_LABEL: Record<NotificationKind, string> = {
  contrato: "Contrato",
  pedido: "Pedido",
  requisicao: "Requisição",
  cotacao: "Cotação",
  fornecedor: "Fornecedor",
};

export function labelNotificationKind(k: NotificationKind): string {
  return KIND_LABEL[k];
}

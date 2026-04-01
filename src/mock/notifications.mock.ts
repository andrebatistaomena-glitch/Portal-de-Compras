import type { AppNotification, NotificationKind } from "@/types/notification";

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

/** Seed inicial — em runtime a página pode marcar como lidas (estado local) */
export const MOCK_NOTIFICATIONS_SEED: AppNotification[] = [
  {
    id: "n1",
    kind: "contrato",
    titulo: "Contrato CT-23877 entra na janela de renovação",
    descricao: "Faltam 41 dias para o término. E-mail simulado ao setor Operações.",
    severity: "warning",
    dataHora: "2026-03-21T08:40:00",
    lida: false,
    linkTo: "/contratos",
  },
  {
    id: "n2",
    kind: "pedido",
    titulo: "Pedido PED-2026-1204 com entrega atrasada",
    descricao: "Fornecedor Metalúrgica Horizonte — SLA de entrega violado.",
    severity: "danger",
    dataHora: "2026-03-21T07:15:00",
    lida: false,
    linkTo: "/pedidos",
  },
  {
    id: "n3",
    kind: "cotacao",
    titulo: "Cotação COT-2026-0311 aguardando resposta",
    descricao: "Prazo limite em menos de 48 horas.",
    severity: "warning",
    dataHora: "2026-03-20T16:00:00",
    lida: true,
    linkTo: "/cotacoes",
  },
  {
    id: "n4",
    kind: "requisicao",
    titulo: "Requisição REQ-2026-0901 pendente de comprador",
    descricao: "Atribuição sugerida: Ricardo Mendes.",
    severity: "info",
    dataHora: "2026-03-20T11:22:00",
    lida: false,
    linkTo: "/requisicoes",
  },
  {
    id: "n5",
    kind: "fornecedor",
    titulo: "Fornecedor com atraso recorrente",
    descricao: "Metalúrgica Horizonte — taxa de atraso acima da média no trimestre.",
    severity: "warning",
    dataHora: "2026-03-19T09:30:00",
    lida: true,
    linkTo: "/fornecedores",
  },
];

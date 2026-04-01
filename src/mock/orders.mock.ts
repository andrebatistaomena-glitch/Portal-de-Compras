import type { DeliveryStatus, PurchaseOrderFollowUp } from "@/types/orderFollowUp";

const LABEL: Record<DeliveryStatus, string> = {
  no_prazo: "No prazo",
  proximo_vencimento: "Próximo do vencimento",
  atrasado: "Atrasado",
  entregue_parcial: "Entregue parcialmente",
  entregue: "Entregue",
};

export function labelDeliveryStatus(s: DeliveryStatus): string {
  return LABEL[s];
}

/** Mock — GET /api/orders/follow-up */
export const MOCK_ORDERS: PurchaseOrderFollowUp[] = [
  {
    id: "o1",
    numero: "PED-2026-1204",
    requisicaoNumero: "REQ-2026-0892",
    fornecedorNome: "Metalúrgica Horizonte Ltda.",
    emailFornecedor: "compras@metalhorizonte.com.br",
    dataPedido: "2026-03-01",
    prazoPrometido: "2026-03-18",
    statusEntrega: "atrasado",
    diasRestantesOuAtraso: -3,
    responsavel: "Ricardo Mendes",
    observacoes: "Material crítico para manutenção.",
  },
  {
    id: "o2",
    numero: "PED-2026-1188",
    requisicaoNumero: "REQ-2026-0741",
    fornecedorNome: "TechSupply Comércio S.A.",
    emailFornecedor: "vendas@techsupply.com.br",
    dataPedido: "2026-03-10",
    prazoPrometido: "2026-03-24",
    statusEntrega: "proximo_vencimento",
    diasRestantesOuAtraso: 3,
    responsavel: "Marina Alves",
  },
  {
    id: "o3",
    numero: "PED-2026-1170",
    requisicaoNumero: "REQ-2026-0602",
    fornecedorNome: "Papelaria Central ME",
    emailFornecedor: "contato@papelariacentral.com.br",
    dataPedido: "2026-03-12",
    prazoPrometido: "2026-03-28",
    statusEntrega: "no_prazo",
    diasRestantesOuAtraso: 7,
    responsavel: "Ricardo Mendes",
  },
  {
    id: "o4",
    numero: "PED-2026-1095",
    requisicaoNumero: "REQ-2026-0511",
    fornecedorNome: "Logística Sul Express",
    emailFornecedor: "comercial@sulexpress.com.br",
    dataPedido: "2026-02-20",
    prazoPrometido: "2026-03-10",
    statusEntrega: "entregue_parcial",
    diasRestantesOuAtraso: 0,
    responsavel: "Marina Alves",
    observacoes: "Falta lote B — confirmado com fornecedor.",
  },
  {
    id: "o5",
    numero: "PED-2026-0980",
    requisicaoNumero: "REQ-2026-0403",
    fornecedorNome: "TechSupply Comércio S.A.",
    emailFornecedor: "vendas@techsupply.com.br",
    dataPedido: "2026-02-01",
    prazoPrometido: "2026-02-25",
    statusEntrega: "entregue",
    diasRestantesOuAtraso: 0,
    responsavel: "Ricardo Mendes",
  },
  {
    id: "o6",
    numero: "PED-2026-1210",
    requisicaoNumero: "REQ-2026-0901",
    fornecedorNome: "Metalúrgica Horizonte Ltda.",
    emailFornecedor: "compras@metalhorizonte.com.br",
    dataPedido: "2026-03-15",
    prazoPrometido: "2026-03-17",
    statusEntrega: "atrasado",
    diasRestantesOuAtraso: -4,
    responsavel: "Ricardo Mendes",
  },
];

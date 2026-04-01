/** Pedido / follow-up de entrega */

export type DeliveryStatus =
  | "no_prazo"
  | "proximo_vencimento"
  | "atrasado"
  | "entregue_parcial"
  | "entregue";

export interface PurchaseOrderFollowUp {
  id: string;
  numero: string;
  requisicaoNumero: string;
  fornecedorNome: string;
  emailFornecedor: string;
  dataPedido: string;
  prazoPrometido: string;
  statusEntrega: DeliveryStatus;
  /** Negativo = atraso */
  diasRestantesOuAtraso: number;
  responsavel: string;
  observacoes?: string;
  /** Valor do pedido (opcional — usado em indicadores / dashboard) */
  valor?: number;
  valorTotal?: number;
}

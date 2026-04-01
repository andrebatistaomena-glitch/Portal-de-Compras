/** Requisição de compra — alinhado ao domínio Certa Procurement (API futura) */

export type RequisitionStatus =
  | "aberta"
  | "em_analise"
  | "em_cotacao"
  | "aprovada"
  | "pedido_emitido"
  | "aguardando_entrega"
  | "concluida"
  | "cancelada";

export type UrgencyLevel = "normal" | "alta" | "critica";

export interface PurchaseRequisition {
  id: string;
  numero: string;
  solicitante: string;
  centroCusto: string;
  categoria: string;
  descricaoItem: string;
  quantidade: number;
  unidade: string;
  urgencia: UrgencyLevel;
  dataSolicitacao: string; // ISO date
  status: RequisitionStatus;
  compradorNome: string;
  observacoes?: string;
  anexosCount: number;
  /** Valor estimado (opcional — BI / indicadores) */
  valorEstimado?: number;
}

export interface RequisitionComment {
  id: string;
  autor: string;
  texto: string;
  data: string;
}

export interface RequisitionAuditEntry {
  id: string;
  tipo: string;
  usuario: string;
  data: string;
  detalhe: string;
}

export interface RequisitionDetail extends PurchaseRequisition {
  comentarios: RequisitionComment[];
  auditoria: RequisitionAuditEntry[];
}

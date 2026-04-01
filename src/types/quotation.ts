/** Cotação / RFQ — preparado para API e integração NetSuite */

export type QuotationStatus =
  | "rascunho"
  | "aberta"
  | "em_analise"
  | "aguardando_resposta"
  | "encerrada"
  | "cancelada";

export type QuotationFreightType = "cif" | "fob";

export interface QuotationSupplier {
  id: string;
  nome: string;
  /** Prazo de entrega prometido (dias úteis) */
  prazoEntregaDias: number;
  condicaoPagamento: string;
  /** CIF = frete incluso no preço; FOB = frete cobrado à parte */
  freteTipo?: QuotationFreightType;
  /** Valor total de frete para a cotação (usado quando FOB) */
  freteValor?: number;
  observacoes?: string;
}

/** Lance por item e fornecedor */
export interface CotacaoItemLance {
  fornecedorId: string;
  precoUnitario: number;
  /** Melhor preço unitário nesta linha (calculado no mock) */
  melhorPrecoLinha?: boolean;
}

export interface CotacaoItem {
  id: string;
  descricao: string;
  quantidade: number;
  unidade: string;
  lances: CotacaoItemLance[];
}

export interface QuotationMapData {
  id: string;
  numero: string;
  requisicaoNumero: string;
  titulo: string;
  dataAbertura: string;
  dataLimite: string;
  status: QuotationStatus;
  compradorNome: string;
  fornecedores: QuotationSupplier[];
  itens: CotacaoItem[];
  /** Fornecedor sugerido pelo sistema (regra mock) */
  fornecedorRecomendadoId?: string;
  /** Melhor prazo entre fornecedores (menor dias) */
  melhorPrazoFornecedorId?: string;
  /** Menor valor total entre fornecedores */
  melhorPrecoFornecedorId?: string;
}

export interface QuotationListRow {
  id: string;
  numero: string;
  requisicaoNumero: string;
  dataAbertura: string;
  dataLimite: string;
  status: QuotationStatus;
  fornecedoresConvidados: number;
  itensCount: number;
  menorTotal: number;
  compradorNome: string;
}

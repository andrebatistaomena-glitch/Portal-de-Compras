/** Indicadores executivos — período selecionável */

export type ReportPeriod = "hoje" | "semana" | "mes" | "trimestre" | "ano";

export interface IndicatorSnapshot {
  totalComprado: number;
  economiaCotacoes: number;
  tempoMedioReqDias: number;
  pedidosAtrasados: number;
  slaComprasPct: number;
  contratosAtivos: number;
  contratosAVencer: number;
  melhorFornecedor: string;
  piorFornecedor: string;
  volumePorCategoria: { categoria: string; valor: number }[];
  volumePorComprador: { nome: string; valor: number }[];
  requisicoesPorCentroCusto: { centro: string; quantidade: number }[];
}

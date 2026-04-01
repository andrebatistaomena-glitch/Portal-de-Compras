import type { QuotationStatus } from "@/types/quotation";

const STATUS_LABEL: Record<QuotationStatus, string> = {
  rascunho: "Rascunho",
  aberta: "Aberta",
  em_analise: "Em análise",
  aguardando_resposta: "Aguardando resposta",
  encerrada: "Encerrada",
  cancelada: "Cancelada",
};

export function labelQuotationStatus(s: QuotationStatus): string {
  return STATUS_LABEL[s];
}

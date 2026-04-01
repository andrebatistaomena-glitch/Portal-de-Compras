import type { QuotationStatus } from "@/types/quotation";
import { labelQuotationStatus } from "@/labels/quotationLabels";

const CLS: Record<QuotationStatus, string> = {
  rascunho: "cp-qoBadge cp-qoBadge--muted",
  aberta: "cp-qoBadge cp-qoBadge--blue",
  em_analise: "cp-qoBadge cp-qoBadge--violet",
  aguardando_resposta: "cp-qoBadge cp-qoBadge--amber",
  encerrada: "cp-qoBadge cp-qoBadge--green",
  cancelada: "cp-qoBadge cp-qoBadge--red",
};

export function QuotationStatusBadge({ status }: { status: QuotationStatus }) {
  return <span className={CLS[status]}>{labelQuotationStatus(status)}</span>;
}

import type { DeliveryStatus } from "@/types/orderFollowUp";
import { labelDeliveryStatus } from "@/labels/orderLabels";

const CLS: Record<DeliveryStatus, string> = {
  no_prazo: "cp-ordBadge cp-ordBadge--ok",
  proximo_vencimento: "cp-ordBadge cp-ordBadge--warn",
  atrasado: "cp-ordBadge cp-ordBadge--bad",
  entregue_parcial: "cp-ordBadge cp-ordBadge--partial",
  entregue: "cp-ordBadge cp-ordBadge--done",
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  return <span className={CLS[status]}>{labelDeliveryStatus(status)}</span>;
}

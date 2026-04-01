import type { ContractStatus } from "@/types/contract";
import { labelContractStatus } from "@/labels/contractLabels";

const CLS: Record<ContractStatus, string> = {
  ativo: "cp-ctBadge cp-ctBadge--ok",
  proximo_vencimento: "cp-ctBadge cp-ctBadge--warn",
  vencendo: "cp-ctBadge cp-ctBadge--danger",
  vencido: "cp-ctBadge cp-ctBadge--bad",
  renovado: "cp-ctBadge cp-ctBadge--muted",
  encerrado: "cp-ctBadge cp-ctBadge--muted",
};

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  return <span className={CLS[status]}>{labelContractStatus(status)}</span>;
}

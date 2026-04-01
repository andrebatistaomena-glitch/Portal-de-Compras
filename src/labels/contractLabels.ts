import type { ContractStatus, RenewalDecision } from "@/types/contract";

const STATUS_LABEL: Record<ContractStatus, string> = {
  ativo: "Ativo",
  proximo_vencimento: "Próximo do vencimento",
  vencendo: "Vencendo",
  vencido: "Vencido",
  renovado: "Renovado",
  encerrado: "Encerrado",
};

export function labelContractStatus(s: ContractStatus): string {
  return STATUS_LABEL[s];
}

const RENEW_LABEL: Record<RenewalDecision, string> = {
  pendente: "Pendente",
  renovar: "Renovar",
  nao_renovar: "Não renovar",
  em_analise: "Em análise",
};

export function labelRenewalDecision(r: RenewalDecision): string {
  return RENEW_LABEL[r];
}

export const ALERTA_RENOVACAO_DIAS = 90;

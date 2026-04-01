import type { SupplierStatus } from "@/types/supplier";

const STATUS_LABEL: Record<SupplierStatus, string> = {
  ativo: "Ativo",
  inativo: "Inativo",
  em_analise: "Em análise",
  bloqueado: "Bloqueado",
};

export function labelSupplierStatus(s: SupplierStatus): string {
  return STATUS_LABEL[s];
}

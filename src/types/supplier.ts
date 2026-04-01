/** Fornecedor — domínio Certa Procurement */

export type SupplierStatus = "ativo" | "inativo" | "em_analise" | "bloqueado";

export type PerformanceTier = "A" | "B" | "C" | "D";

export interface Supplier {
  id: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  categoria: string;
  contatoComercial: string;
  email: string;
  telefone: string;
  endereco: string;
  status: SupplierStatus;
  prazoMedioEntregaDias: number;
  performance: PerformanceTier;
  avaliacao: number; /* 0–5 */
  taxaAtrasoPct: number;
  leadTimeMedioDias: number;
  taxaAtendimentoPct: number;
  observacoes?: string;
  /** uso estimado (mock) */
  pedidos12m: number;
  contratosAtivos: number;
  cotacoesParticipadas12m: number;
}

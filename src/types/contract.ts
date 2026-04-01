/** Contrato corporativo */

export type ContractStatus =
  | "ativo"
  | "proximo_vencimento"
  | "vencendo"
  | "vencido"
  | "renovado"
  | "encerrado";

export type RenewalDecision = "pendente" | "renovar" | "nao_renovar" | "em_analise";

export interface Contract {
  id: string;
  numero: string;
  fornecedorNome: string;
  tipo: string;
  objeto: string;
  valor: number;
  /** Alguns registos da API usam valorTotal */
  valorTotal?: number;
  dataInicio: string;
  dataFim: string;
  status: ContractStatus;
  responsavel: string;
  area: string;
  observacoes?: string;
  anexosCount: number;
  /** Dias até o fim (negativo = já vencido) — pode vir da API */
  diasAteFim: number;
  decisaoRenovacao: RenewalDecision;
  /** E-mail simulado ao setor quando entra na janela de 90 dias */
  alertaEnviado?: boolean;
}

import type { Contract, ContractStatus, RenewalDecision } from "@/types/contract";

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

/** Janela de alerta institucional (dias) — alinhar à regra de 3 meses */
export const ALERTA_RENOVACAO_DIAS = 90;

/**
 * Mock — referência de "hoje" alinhada ao demo (mar/2026).
 * Em produção: calcular dias a partir da data atual do servidor.
 */
export const MOCK_CONTRACTS: Contract[] = [
  {
    id: "c1",
    numero: "CT-24089",
    fornecedorNome: "Metalúrgica Horizonte Ltda.",
    tipo: "Fornecimento",
    objeto: "Peças e manutenção preventiva — 24 meses",
    valor: 890_000,
    dataInicio: "2024-06-12",
    dataFim: "2026-06-12",
    status: "proximo_vencimento",
    responsavel: "Marina Alves",
    area: "Suprimentos",
    anexosCount: 4,
    diasAteFim: 83,
    decisaoRenovacao: "em_analise",
    alertaEnviado: true,
    observacoes: "Revisão anual de preços prevista em cláusula 8.2.",
  },
  {
    id: "c2",
    numero: "CT-24102",
    fornecedorNome: "TechSupply Comércio S.A.",
    tipo: "Licenciamento",
    objeto: "Suporte e licenças de software corporativo",
    valor: 420_000,
    dataInicio: "2025-05-28",
    dataFim: "2026-05-28",
    status: "proximo_vencimento",
    responsavel: "Ricardo Mendes",
    area: "TI",
    anexosCount: 2,
    diasAteFim: 68,
    decisaoRenovacao: "pendente",
    alertaEnviado: true,
  },
  {
    id: "c3",
    numero: "CT-23877",
    fornecedorNome: "Serviços Integrados Beta",
    tipo: "Prestação de serviços",
    objeto: "Facilities e recepção — unidade SP",
    valor: 1_200_000,
    dataInicio: "2023-05-01",
    dataFim: "2026-05-01",
    status: "vencendo",
    responsavel: "Marina Alves",
    area: "Operações",
    anexosCount: 5,
    diasAteFim: 41,
    decisaoRenovacao: "renovar",
    alertaEnviado: true,
  },
  {
    id: "c4",
    numero: "CT-23500",
    fornecedorNome: "Papelaria Central ME",
    tipo: "Fornecimento",
    objeto: "Materiais de escritório — catálogo anual",
    valor: 180_000,
    dataInicio: "2025-01-10",
    dataFim: "2027-01-10",
    status: "ativo",
    responsavel: "Ricardo Mendes",
    area: "Compras indiretas",
    anexosCount: 1,
    diasAteFim: 295,
    decisaoRenovacao: "pendente",
    alertaEnviado: false,
  },
  {
    id: "c5",
    numero: "CT-22011",
    fornecedorNome: "Logística Sul Express",
    tipo: "Transporte",
    objeto: "Frete regional Sul/Sudeste",
    valor: 2_100_000,
    dataInicio: "2022-03-01",
    dataFim: "2026-02-15",
    status: "vencido",
    responsavel: "Marina Alves",
    area: "Logística",
    anexosCount: 3,
    diasAteFim: -34,
    decisaoRenovacao: "nao_renovar",
    alertaEnviado: true,
  },
  {
    id: "c6",
    numero: "CT-24800",
    fornecedorNome: "TechSupply Comércio S.A.",
    tipo: "Fornecimento",
    objeto: "Hardware padrão — aditivo 2026",
    valor: 95_000,
    dataInicio: "2026-01-01",
    dataFim: "2026-12-31",
    status: "ativo",
    responsavel: "Ricardo Mendes",
    area: "TI",
    anexosCount: 1,
    diasAteFim: 285,
    decisaoRenovacao: "pendente",
    alertaEnviado: false,
  },
];

/**
 * Dados fictícios para o Dashboard — substituir por GET /api/dashboard no futuro.
 * Mantidos centralizados para facilitar swap com API REST / NetSuite.
 */

export interface DashboardKpi {
  id: string;
  label: string;
  value: number | string;
  hint: string;
  /** destaque visual (ex.: alerta) */
  variant?: "default" | "danger" | "success" | "warning";
  /** se value for number e format = currency */
  format?: "number" | "currency" | "percent";
}

export const DASHBOARD_KPIS: DashboardKpi[] = [
  {
    id: "req_abertas",
    label: "Requisições abertas",
    value: 47,
    hint: "Inclui abertas + em análise",
    format: "number",
  },
  {
    id: "em_cotacao",
    label: "Em cotação",
    value: 23,
    hint: "Aguardando retorno de fornecedores",
    variant: "warning",
    format: "number",
  },
  {
    id: "pedidos_andamento",
    label: "Pedidos em andamento",
    value: 62,
    hint: "Emitidos até entrega final",
    format: "number",
  },
  {
    id: "entregas_atrasadas",
    label: "Entregas atrasadas",
    value: 9,
    hint: "SLA de entrega violado",
    variant: "danger",
    format: "number",
  },
  {
    id: "fornecedores_ativos",
    label: "Fornecedores ativos",
    value: 128,
    hint: "Homologados nos últimos 12 meses",
    format: "number",
  },
  {
    id: "contratos_vencer",
    label: "Contratos a vencer (90 dias)",
    value: 7,
    hint: "Renovação ou encerramento",
    variant: "warning",
    format: "number",
  },
  {
    id: "valor_comprado",
    label: "Valor comprado (mês)",
    value: 4_280_000,
    hint: "Pedidos faturados no período",
    format: "currency",
  },
  {
    id: "economia",
    label: "Economia em negociações",
    value: 312_400,
    hint: "Vs. referência de mercado (estimado)",
    variant: "success",
    format: "currency",
  },
];

export const REQUISITIONS_BY_STATUS = [
  { status: "Aberta", qty: 12, fill: "#3b82f6" },
  { status: "Em análise", qty: 18, fill: "#8b5cf6" },
  { status: "Em cotação", qty: 23, fill: "#f59e0b" },
  { status: "Aprovada", qty: 9, fill: "#143a6b" },
  { status: "Pedido emitido", qty: 31, fill: "#0ea5e9" },
  { status: "Aguardando entrega", qty: 27, fill: "#64748b" },
  { status: "Concluída", qty: 141, fill: "#22c55e" },
];

export const PURCHASES_BY_MONTH = [
  { month: "Out", valor: 3_100_000 },
  { month: "Nov", valor: 3_450_000 },
  { month: "Dez", valor: 3_890_000 },
  { month: "Jan", valor: 3_720_000 },
  { month: "Fev", valor: 4_050_000 },
  { month: "Mar", valor: 4_280_000 },
];

export const SUPPLIERS_TOP_DELAYS = [
  { id: "s1", name: "Metalúrgica Horizonte Ltda.", delays: 14, avgDaysLate: 6.2 },
  { id: "s2", name: "TechSupply Comércio S.A.", delays: 9, avgDaysLate: 4.1 },
  { id: "s3", name: "Papelaria Central ME", delays: 7, avgDaysLate: 3.5 },
  { id: "s4", name: "Logística Sul Express", delays: 6, avgDaysLate: 2.8 },
];

export const CONTRACTS_EXPIRING_SOON = [
  {
    id: "CT-24089",
    supplier: "Metalúrgica Horizonte Ltda.",
    endDate: "2026-06-12",
    daysLeft: 83,
    value: 890_000,
  },
  {
    id: "CT-24102",
    supplier: "TechSupply Comércio S.A.",
    endDate: "2026-05-28",
    daysLeft: 68,
    value: 420_000,
  },
  {
    id: "CT-23877",
    supplier: "Serviços Integrados Beta",
    endDate: "2026-05-01",
    daysLeft: 41,
    value: 1_200_000,
  },
];

export type AlertSeverity = "danger" | "warning" | "info";

export const DASHBOARD_ALERTS: {
  id: string;
  severity: AlertSeverity;
  title: string;
  detail: string;
  time: string;
}[] = [
  {
    id: "a1",
    severity: "danger",
    title: "9 pedidos com entrega atrasada",
    detail: "Inclui materiais críticos para manutenção — revisar follow-up.",
    time: "há 12 min",
  },
  {
    id: "a2",
    severity: "warning",
    title: "7 contratos com vencimento em até 90 dias",
    detail: "Fluxo de renovação deve ser iniciado conforme política interna.",
    time: "há 1 h",
  },
  {
    id: "a3",
    severity: "info",
    title: "4 cotações aguardando resposta",
    detail: "Prazo limite em menos de 48h para RFQ-2026-0143.",
    time: "há 2 h",
  },
];

export const ACTIVITY_TIMELINE = [
  {
    id: "t1",
    who: "Ricardo Mendes",
    action: "atualizou status da requisição",
    ref: "REQ-2026-0892 → Em cotação",
    when: "14:22",
  },
  {
    id: "t2",
    who: "Marina Alves",
    action: "registrou economia em cotação",
    ref: "COT-2026-0311 · R$ 47 mil",
    when: "13:05",
  },
  {
    id: "t3",
    who: "Sistema",
    action: "alerta automático de contrato",
    ref: "CT-23877 · vence em 41 dias",
    when: "11:40",
  },
  {
    id: "t4",
    who: "Ricardo Mendes",
    action: "enviou cobrança ao fornecedor",
    ref: "PED-2026-1204 · Metalúrgica Horizonte",
    when: "09:18",
  },
];

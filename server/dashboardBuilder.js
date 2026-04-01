/**
 * Agrega dados do armazenamento para o dashboard (sem mocks).
 */

const REQ_STATUS_LABEL = {
  aberta: "Aberta",
  em_analise: "Em análise",
  em_cotacao: "Em cotação",
  aprovada: "Aprovada",
  pedido_emitido: "Pedido emitido",
  aguardando_entrega: "Aguardando entrega",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

const REQ_STATUS_FILL = {
  aberta: "#3b82f6",
  em_analise: "#8b5cf6",
  em_cotacao: "#f59e0b",
  aprovada: "#143a6b",
  pedido_emitido: "#0ea5e9",
  aguardando_entrega: "#64748b",
  concluida: "#22c55e",
  cancelada: "#94a3b8",
};

const MONTHS_PT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function daysBetween(a, b) {
  const d1 = new Date(a);
  const d2 = new Date(b);
  return Math.round((d2 - d1) / (86400 * 1000));
}

export function buildDashboardPayload({
  requisitions = [],
  orders = [],
  suppliers = [],
  contracts = [],
  quotationMaps = [],
}) {
  const reqAbertas = requisitions.filter((r) => r.status === "aberta" || r.status === "em_analise")
    .length;
  const emCotacao = requisitions.filter((r) => r.status === "em_cotacao").length;
  const pedidosAndamento = orders.filter((o) => o.statusEntrega && o.statusEntrega !== "entregue").length;
  const entregasAtrasadas = orders.filter((o) => o.statusEntrega === "atrasado").length;
  const fornecedoresAtivos = suppliers.filter((s) => s.status === "ativo").length;
  const hoje = new Date();
  const em90d = new Date(hoje);
  em90d.setDate(em90d.getDate() + 90);
  const contratosAVencer = contracts.filter((c) => {
    if (!c.dataFim || c.status === "vencido" || c.status === "encerrado") return false;
    const fim = new Date(c.dataFim);
    return fim <= em90d && fim >= hoje;
  }).length;

  let valorMes = 0;
  for (const o of orders) {
    const v = o.valorTotal ?? o.valor;
    if (typeof v === "number") valorMes += v;
  }

  const kpis = [
    {
      id: "req_abertas",
      label: "Requisições abertas / em análise",
      value: reqAbertas,
      hint: "Soma de abertas + em análise",
      format: "number",
    },
    {
      id: "em_cotacao",
      label: "Em cotação",
      value: emCotacao,
      hint: "Requisições em cotação",
      variant: emCotacao > 0 ? "warning" : "default",
      format: "number",
    },
    {
      id: "pedidos_andamento",
      label: "Pedidos em andamento",
      value: pedidosAndamento,
      hint: "Pedidos não entregues",
      format: "number",
    },
    {
      id: "entregas_atrasadas",
      label: "Entregas atrasadas",
      value: entregasAtrasadas,
      hint: "Pedidos com SLA violado",
      variant: entregasAtrasadas > 0 ? "danger" : "default",
      format: "number",
    },
    {
      id: "fornecedores_ativos",
      label: "Fornecedores ativos",
      value: fornecedoresAtivos,
      hint: "Status ativo no cadastro",
      format: "number",
    },
    {
      id: "contratos_vencer",
      label: "Contratos a vencer (90 dias)",
      value: contratosAVencer,
      hint: "Término dentro da janela",
      variant: contratosAVencer > 0 ? "warning" : "default",
      format: "number",
    },
    {
      id: "valor_comprado",
      label: "Valor total (pedidos cadastrados)",
      value: valorMes,
      hint: "Soma de valorTotal dos pedidos",
      format: "currency",
    },
    {
      id: "cotacoes_abertas",
      label: "Cotações no sistema",
      value: quotationMaps.length,
      hint: "Mapas guardados (todos os utilizadores — resumo global)",
      format: "number",
    },
  ];

  const statusCount = {};
  for (const r of requisitions) {
    const k = r.status || "aberta";
    statusCount[k] = (statusCount[k] || 0) + 1;
  }
  const requisitionsByStatus = Object.keys(REQ_STATUS_LABEL).map((key) => ({
    status: REQ_STATUS_LABEL[key],
    qty: statusCount[key] || 0,
    fill: REQ_STATUS_FILL[key] || "#94a3b8",
  }));

  const byMonth = {};
  for (const o of orders) {
    const d = o.dataEmissao || o.dataPedido || o.createdAt;
    if (!d) continue;
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) continue;
    const key = `${dt.getFullYear()}-${dt.getMonth()}`;
    const v = o.valorTotal ?? o.valor;
    byMonth[key] = (byMonth[key] || 0) + (typeof v === "number" ? v : 0);
  }
  const sortedKeys = Object.keys(byMonth).sort();
  const last6 = sortedKeys.slice(-6);
  const purchasesByMonth = last6.map((k) => {
    const [, monthIndex] = k.split("-").map(Number);
    return { month: MONTHS_PT[monthIndex] ?? String(monthIndex), valor: byMonth[k] };
  });

  const supplierDelays = suppliers
    .map((s) => ({
      id: s.id,
      name: s.razaoSocial || s.nomeFantasia || s.id,
      delays: typeof s.cotacoesParticipadas12m === "number" ? Math.min(s.cotacoesParticipadas12m, 99) : 0,
      avgDaysLate: typeof s.taxaAtrasoPct === "number" ? s.taxaAtrasoPct / 10 : 0,
    }))
    .filter((x) => x.delays > 0 || x.avgDaysLate > 0)
    .sort((a, b) => b.avgDaysLate - a.avgDaysLate)
    .slice(0, 8);

  const contractsExpiringSoon = contracts
    .filter((c) => c.dataFim && c.status !== "encerrado" && c.status !== "vencido")
    .map((c) => {
      const daysLeft = daysBetween(hoje.toISOString().slice(0, 10), c.dataFim);
      return {
        id: c.numero || c.id,
        supplier: c.fornecedorNome || "—",
        endDate: c.dataFim,
        daysLeft,
        value: typeof c.valor === "number" ? c.valor : typeof c.valorTotal === "number" ? c.valorTotal : 0,
      };
    })
    .filter((c) => c.daysLeft >= 0 && c.daysLeft <= 120)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 8);

  const alerts = [];
  if (entregasAtrasadas > 0) {
    alerts.push({
      id: "late-deliveries",
      severity: "danger",
      title: `${entregasAtrasadas} pedido(s) com entrega atrasada`,
      detail: "Revise follow-up na página Pedidos.",
      time: "agora",
    });
  }
  if (contratosAVencer > 0) {
    alerts.push({
      id: "contracts-window",
      severity: "warning",
      title: `${contratosAVencer} contrato(s) com término em até 90 dias`,
      detail: "Planeje renovação ou encerramento.",
      time: "agora",
    });
  }
  const cotAberta = quotationMaps.filter((q) => q.status === "aberta" || q.status === "aguardando_resposta")
    .length;
  if (cotAberta > 0) {
    alerts.push({
      id: "cot-open",
      severity: "info",
      title: `${cotAberta} cotação(ões) em aberto ou aguardando resposta`,
      detail: "Consulte a página Cotações.",
      time: "agora",
    });
  }

  const activityTimeline = [];
  const recentReq = [...requisitions]
    .sort((a, b) => String(b.dataSolicitacao || "").localeCompare(String(a.dataSolicitacao || "")))
    .slice(0, 3);
  for (const r of recentReq) {
    activityTimeline.push({
      id: `req-${r.id}`,
      who: r.compradorNome || "Compras",
      action: "requisição registada / atualizada",
      ref: `${r.numero || r.id} · ${REQ_STATUS_LABEL[r.status] || r.status}`,
      when: (r.dataSolicitacao || "").slice(0, 10) || "—",
    });
  }

  return {
    kpis,
    requisitionsByStatus,
    purchasesByMonth,
    alerts,
    activityTimeline,
    suppliersTopDelays: supplierDelays,
    contractsExpiringSoon,
  };
}

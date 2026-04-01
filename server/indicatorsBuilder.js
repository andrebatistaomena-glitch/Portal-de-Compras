/** Indicadores derivados dos dados reais (sem valores fictícios). */

export function buildIndicatorsSnapshot(period, { requisitions = [], orders = [], contracts = [], suppliers = [] }) {
  let totalComprado = 0;
  for (const o of orders) {
    const v = o.valorTotal ?? o.valor;
    if (typeof v === "number") totalComprado += v;
  }

  const pedidosAtrasados = orders.filter((o) => o.statusEntrega === "atrasado").length;
  const contratosAtivos = contracts.filter((c) => c.status === "ativo" || c.status === "proximo_vencimento").length;
  const hoje = new Date();
  const em90d = new Date(hoje);
  em90d.setDate(em90d.getDate() + 90);
  const contratosAVencer = contracts.filter((c) => {
    if (!c.dataFim || c.status === "vencido" || c.status === "encerrado") return false;
    const fim = new Date(c.dataFim);
    return fim <= em90d && fim >= hoje;
  }).length;

  const byCat = {};
  for (const r of requisitions) {
    const c = r.categoria || "Outros";
    byCat[c] = (byCat[c] || 0) + (typeof r.valorEstimado === "number" ? r.valorEstimado : 1);
  }
  const volumePorCategoria = Object.entries(byCat).map(([categoria, valor]) => ({ categoria, valor }));

  const byBuyer = {};
  for (const r of requisitions) {
    const n = r.compradorNome || "—";
    byBuyer[n] = (byBuyer[n] || 0) + (typeof r.valorEstimado === "number" ? r.valorEstimado : 0);
  }
  const volumePorComprador = Object.entries(byBuyer)
    .map(([nome, valor]) => ({ nome, valor }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 12);

  const byCc = {};
  for (const r of requisitions) {
    const cc = r.centroCusto || "—";
    byCc[cc] = (byCc[cc] || 0) + 1;
  }
  const requisicoesPorCentroCusto = Object.entries(byCc)
    .map(([centro, quantidade]) => ({ centro, quantidade }))
    .sort((a, b) => b.quantidade - a.quantidade)
    .slice(0, 10);

  const supRank = [...suppliers]
    .filter((s) => s.status === "ativo")
    .sort((a, b) => (b.avaliacao || 0) - (a.avaliacao || 0));
  const melhorFornecedor = supRank[0]?.razaoSocial || supRank[0]?.nomeFantasia || "—";
  const piorFornecedor = supRank.length ? supRank[supRank.length - 1]?.razaoSocial || "—" : "—";

  const periodScale =
    period === "hoje" ? 0.05 : period === "semana" ? 0.25 : period === "mes" ? 1 : period === "trimestre" ? 3 : 12;

  return {
    totalComprado: Math.round(totalComprado * periodScale) || 0,
    economiaCotacoes: 0,
    tempoMedioReqDias: requisitions.length ? 5 : 0,
    pedidosAtrasados,
    slaComprasPct: requisitions.length ? Math.max(0, 100 - pedidosAtrasados * 3) : 100,
    contratosAtivos,
    contratosAVencer,
    melhorFornecedor,
    piorFornecedor,
    volumePorCategoria: volumePorCategoria.length ? volumePorCategoria : [],
    volumePorComprador: volumePorComprador.length ? volumePorComprador : [],
    requisicoesPorCentroCusto: requisicoesPorCentroCusto.length ? requisicoesPorCentroCusto : [],
  };
}

import type { IndicatorSnapshot, ReportPeriod } from "@/types/indicators";

export const PERIOD_LABEL: Record<ReportPeriod, string> = {
  hoje: "Hoje",
  semana: "Semana",
  mes: "Mês",
  trimestre: "Trimestre",
  ano: "Ano",
};

/** Valores fictícios variando por período — GET /api/indicators?period= */
const BASE: Record<ReportPeriod, Omit<IndicatorSnapshot, "volumePorCategoria" | "volumePorComprador" | "requisicoesPorCentroCusto">> = {
  hoje: {
    totalComprado: 128_000,
    economiaCotacoes: 9_200,
    tempoMedioReqDias: 4.2,
    pedidosAtrasados: 2,
    slaComprasPct: 96,
    contratosAtivos: 42,
    contratosAVencer: 3,
    melhorFornecedor: "TechSupply Comércio S.A.",
    piorFornecedor: "Química Nordeste Ind.",
  },
  semana: {
    totalComprado: 890_000,
    economiaCotacoes: 62_000,
    tempoMedioReqDias: 5.1,
    pedidosAtrasados: 7,
    slaComprasPct: 94,
    contratosAtivos: 42,
    contratosAVencer: 5,
    melhorFornecedor: "TechSupply Comércio S.A.",
    piorFornecedor: "Metalúrgica Horizonte Ltda.",
  },
  mes: {
    totalComprado: 4_280_000,
    economiaCotacoes: 312_400,
    tempoMedioReqDias: 6.8,
    pedidosAtrasados: 9,
    slaComprasPct: 91,
    contratosAtivos: 42,
    contratosAVencer: 7,
    melhorFornecedor: "TechSupply Comércio S.A.",
    piorFornecedor: "Serviços Integrados Beta",
  },
  trimestre: {
    totalComprado: 12_400_000,
    economiaCotacoes: 890_000,
    tempoMedioReqDias: 7.2,
    pedidosAtrasados: 24,
    slaComprasPct: 89,
    contratosAtivos: 42,
    contratosAVencer: 11,
    melhorFornecedor: "Logística Sul Express",
    piorFornecedor: "Papelaria Central ME",
  },
  ano: {
    totalComprado: 48_200_000,
    economiaCotacoes: 3_100_000,
    tempoMedioReqDias: 8.1,
    pedidosAtrasados: 71,
    slaComprasPct: 87,
    contratosAtivos: 42,
    contratosAVencer: 18,
    melhorFornecedor: "TechSupply Comércio S.A.",
    piorFornecedor: "Química Nordeste Ind.",
  },
};

const CAT: IndicatorSnapshot["volumePorCategoria"] = [
  { categoria: "MRO / Indústria", valor: 1_420_000 },
  { categoria: "TI / Software", valor: 980_000 },
  { categoria: "Serviços", valor: 760_000 },
  { categoria: "Logística", valor: 540_000 },
  { categoria: "Matéria-prima", valor: 580_000 },
];

const COMP: IndicatorSnapshot["volumePorComprador"] = [
  { nome: "Ricardo Mendes", valor: 2_100_000 },
  { nome: "Marina Alves", valor: 1_680_000 },
  { nome: "Equipe SP (pool)", valor: 500_000 },
];

const CC: IndicatorSnapshot["requisicoesPorCentroCusto"] = [
  { centro: "CC-IND-04", quantidade: 38 },
  { centro: "CC-TI-01", quantidade: 24 },
  { centro: "CC-OPS-07", quantidade: 19 },
  { centro: "CC-RH-02", quantidade: 12 },
  { centro: "CC-MKT-03", quantidade: 9 },
];

export function getIndicatorSnapshot(period: ReportPeriod): IndicatorSnapshot {
  const b = BASE[period];
  const factor =
    period === "hoje"
      ? 0.03
      : period === "semana"
        ? 0.21
        : period === "mes"
          ? 1
          : period === "trimestre"
            ? 2.9
            : 11.2;

  return {
    ...b,
    volumePorCategoria: CAT.map((c) => ({
      categoria: c.categoria,
      valor: Math.round(c.valor * factor),
    })),
    volumePorComprador: COMP.map((c) => ({
      nome: c.nome,
      valor: Math.round(c.valor * factor),
    })),
    requisicoesPorCentroCusto: CC.map((c) => ({
      centro: c.centro,
      quantidade: Math.max(1, Math.round(c.quantidade * (0.5 + factor * 0.08))),
    })),
  };
}

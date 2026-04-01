import type {
  CotacaoItem,
  QuotationListRow,
  QuotationMapData,
  QuotationStatus,
} from "@/types/quotation";

const STATUS_LABEL: Record<QuotationStatus, string> = {
  rascunho: "Rascunho",
  aberta: "Aberta",
  em_analise: "Em análise",
  aguardando_resposta: "Aguardando resposta",
  encerrada: "Encerrada",
  cancelada: "Cancelada",
};

export function labelQuotationStatus(s: QuotationStatus): string {
  return STATUS_LABEL[s];
}

const F1 = { id: "f-metal", nome: "Metalúrgica Horizonte Ltda." };
const F2 = { id: "f-tech", nome: "TechSupply Comércio S.A." };
const F3 = { id: "f-pap", nome: "Papelaria Central ME" };

function buildItem(
  id: string,
  desc: string,
  qty: number,
  unit: string,
  prices: [number, number, number],
): CotacaoItem {
  const lances = [F1.id, F2.id, F3.id].map((fornecedorId, i) => ({
    fornecedorId,
    precoUnitario: prices[i],
  }));
  const minP = Math.min(...prices);
  return {
    id,
    descricao: desc,
    quantidade: qty,
    unidade: unit,
    lances: lances.map((L) => ({
      ...L,
      melhorPrecoLinha: L.precoUnitario === minP,
    })),
  };
}

/** Mapa completo — COT-2026-0311 */
export const MOCK_QUOTATION_MAP_A: QuotationMapData = {
  id: "qm1",
  numero: "COT-2026-0311",
  requisicaoNumero: "REQ-2026-0892",
  titulo: "Peças MRO — linha de embalagem",
  dataAbertura: "2026-03-14",
  dataLimite: "2026-03-22",
  status: "em_analise",
  compradorNome: "Ricardo Mendes",
  fornecedores: [
    {
      id: F1.id,
      nome: F1.nome,
      prazoEntregaDias: 28,
      condicaoPagamento: "28 DDL",
      freteTipo: "cif",
      freteValor: 0,
    },
    {
      id: F2.id,
      nome: F2.nome,
      prazoEntregaDias: 14,
      condicaoPagamento: "21 DDL",
      freteTipo: "fob",
      freteValor: 240,
    },
    {
      id: F3.id,
      nome: F3.nome,
      prazoEntregaDias: 21,
      condicaoPagamento: "28 DDL",
      freteTipo: "fob",
      freteValor: 380,
    },
  ],
  itens: [
    buildItem("i1", "Rolamento 6205-2RS", 24, "UN", [118.5, 112.0, 124.9]),
    buildItem("i2", "Correia dentada HTD 8M", 12, "UN", [340.0, 355.0, 329.5]),
    buildItem("i3", "Kit parafusos INOX M8", 48, "UN", [2.15, 2.05, 2.4]),
  ],
  melhorPrazoFornecedorId: F2.id,
  melhorPrecoFornecedorId: F2.id,
  fornecedorRecomendadoId: F2.id,
};

/** Segunda cotação — encerrada (histórico) */
export const MOCK_QUOTATION_MAP_B: QuotationMapData = {
  id: "qm2",
  numero: "COT-2026-0288",
  requisicaoNumero: "REQ-2026-0741",
  titulo: "Licenças antivírus corporativo",
  dataAbertura: "2026-02-20",
  dataLimite: "2026-03-01",
  status: "encerrada",
  compradorNome: "Marina Alves",
  fornecedores: [
    {
      id: F1.id,
      nome: F1.nome,
      prazoEntregaDias: 7,
      condicaoPagamento: "À vista",
      freteTipo: "fob",
      freteValor: 150,
    },
    {
      id: F2.id,
      nome: F2.nome,
      prazoEntregaDias: 5,
      condicaoPagamento: "28 DDL",
      freteTipo: "cif",
      freteValor: 0,
    },
    {
      id: F3.id,
      nome: F3.nome,
      prazoEntregaDias: 10,
      condicaoPagamento: "21 DDL",
      freteTipo: "fob",
      freteValor: 220,
    },
  ],
  itens: [buildItem("b1", "Licença endpoint (ano)", 450, "lic.", [89.0, 92.5, 87.25])],
  melhorPrazoFornecedorId: F2.id,
  melhorPrecoFornecedorId: F3.id,
  fornecedorRecomendadoId: F3.id,
};

export const MOCK_QUOTATION_MAPS: QuotationMapData[] = [MOCK_QUOTATION_MAP_A, MOCK_QUOTATION_MAP_B];

export function totalPorFornecedor(q: QuotationMapData, fornecedorId: string): number {
  let t = 0;
  for (const item of q.itens) {
    const l = item.lances.find((x) => x.fornecedorId === fornecedorId);
    if (l) t += l.precoUnitario * item.quantidade;
  }
  const fornecedor = q.fornecedores.find((f) => f.id === fornecedorId);
  if (fornecedor?.freteTipo === "fob") {
    t += Number(fornecedor.freteValor ?? 0);
  }
  return t;
}

export const MOCK_QUOTATION_LIST: QuotationListRow[] = MOCK_QUOTATION_MAPS.map((q) => {
  const totals = q.fornecedores.map((f) => totalPorFornecedor(q, f.id));
  const menorTotal = Math.min(...totals);
  return {
    id: q.id,
    numero: q.numero,
    requisicaoNumero: q.requisicaoNumero,
    dataAbertura: q.dataAbertura,
    dataLimite: q.dataLimite,
    status: q.status,
    fornecedoresConvidados: q.fornecedores.length,
    itensCount: q.itens.length,
    menorTotal,
    compradorNome: q.compradorNome,
  };
});

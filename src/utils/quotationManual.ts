import type {
  CotacaoItem,
  QuotationFreightType,
  QuotationListRow,
  QuotationMapData,
  QuotationStatus,
  QuotationSupplier,
} from "@/types/quotation";
import { totalPorFornecedor } from "@/utils/quotationTotals";
import { formatBRLDraft } from "@/utils/brlInput";

export interface ManualSupplierInput {
  nome: string;
  prazoEntregaDias: number;
  condicaoPagamento: string;
  freteTipo: QuotationFreightType;
  freteValor: number;
}

export interface ManualItemInput {
  descricao: string;
  quantidade: number;
  unidade: string;
  /** Um preço unitário por fornecedor (mesma ordem) */
  precos: number[];
}

/** Rascunho do formulário de cotação manual (modal) */
export type QuotationFormSupplierDraft = {
  nome: string;
  prazo: string;
  condicao: string;
  freteTipo: QuotationFreightType;
  freteValor: string;
};

export type QuotationFormItemDraft = {
  descricao: string;
  quantidade: string;
  unidade: string;
  precos: [string, string, string];
};

function padFornecedoresToThree(map: QuotationMapData): QuotationSupplier[] {
  const list = [...map.fornecedores];
  while (list.length < 3) {
    list.push({
      id: "",
      nome: "",
      prazoEntregaDias: 15,
      condicaoPagamento: "28 DDL",
      freteTipo: "cif",
      freteValor: 0,
    });
  }
  return list.slice(0, 3);
}

function formatQtyDraft(q: number): string {
  if (!Number.isFinite(q)) return "1";
  if (Number.isInteger(q)) return String(q);
  return String(q).replace(".", ",");
}

export function quotationMapToFormDraft(map: QuotationMapData): {
  numero: string;
  requisicaoNumero: string;
  titulo: string;
  dataAbertura: string;
  dataLimite: string;
  status: QuotationStatus;
  compradorNome: string;
  suppliers: QuotationFormSupplierDraft[];
  items: QuotationFormItemDraft[];
} {
  const three = padFornecedoresToThree(map);
  const ids = three.map((f) => f.id);

  const items: QuotationFormItemDraft[] =
    map.itens.length === 0
      ? [
          {
            descricao: "",
            quantidade: "1",
            unidade: "UN",
            precos: ["", "", ""],
          },
        ]
      : map.itens.map((it) => {
          const precos: [string, string, string] = [
            formatBRLDraft(
              it.lances.find((l) => l.fornecedorId === ids[0])?.precoUnitario ?? 0,
            ),
            formatBRLDraft(
              it.lances.find((l) => l.fornecedorId === ids[1])?.precoUnitario ?? 0,
            ),
            formatBRLDraft(
              it.lances.find((l) => l.fornecedorId === ids[2])?.precoUnitario ?? 0,
            ),
          ];
          return {
            descricao: it.descricao,
            quantidade: formatQtyDraft(it.quantidade),
            unidade: it.unidade || "UN",
            precos,
          };
        });

  return {
    numero: map.numero,
    requisicaoNumero: map.requisicaoNumero,
    titulo: map.titulo,
    dataAbertura: map.dataAbertura,
    dataLimite: map.dataLimite,
    status: map.status,
    compradorNome: map.compradorNome,
    suppliers: three.map((f) => ({
      nome: f.nome,
      prazo: String(f.prazoEntregaDias),
      condicao: f.condicaoPagamento || "28 DDL",
      freteTipo: f.freteTipo ?? "cif",
      freteValor: formatBRLDraft(f.freteValor ?? 0),
    })),
    items,
  };
}

export function buildManualQuotationMap(params: {
  id: string;
  numero: string;
  requisicaoNumero: string;
  titulo: string;
  dataAbertura: string;
  dataLimite: string;
  status: QuotationStatus;
  compradorNome: string;
  fornecedores: ManualSupplierInput[];
  itens: ManualItemInput[];
}): QuotationMapData {
  const fornecedores: QuotationSupplier[] = params.fornecedores.map((f, i) => ({
    id: `f-man-${params.id}-${i}`,
    nome: f.nome.trim(),
    prazoEntregaDias: Math.max(0, Math.floor(f.prazoEntregaDias)),
    condicaoPagamento: f.condicaoPagamento.trim() || "—",
    freteTipo: f.freteTipo,
    freteValor: Math.max(0, Number(f.freteValor) || 0),
  }));

  const fids = fornecedores.map((f) => f.id);

  const itens: CotacaoItem[] = params.itens.map((it, idx) => {
    const lances = fids.map((fornecedorId, i) => ({
      fornecedorId,
      precoUnitario: Number(it.precos[i]) || 0,
    }));
    const prices = lances.map((l) => l.precoUnitario);
    const minP = prices.length ? Math.min(...prices) : 0;
    return {
      id: `i-${params.id}-${idx}`,
      descricao: it.descricao.trim(),
      quantidade: Math.max(0, it.quantidade),
      unidade: it.unidade.trim() || "UN",
      lances: lances.map((L) => ({
        ...L,
        melhorPrecoLinha: L.precoUnitario === minP && prices.filter((p) => p === minP).length > 0,
      })),
    };
  });

  const base: QuotationMapData = {
    id: params.id,
    numero: params.numero.trim(),
    requisicaoNumero: params.requisicaoNumero.trim(),
    titulo: params.titulo.trim(),
    dataAbertura: params.dataAbertura,
    dataLimite: params.dataLimite,
    status: params.status,
    compradorNome: params.compradorNome.trim(),
    fornecedores,
    itens,
  };

  if (!fornecedores.length) {
    return {
      ...base,
    };
  }

  const totals = fornecedores.map((f) => totalPorFornecedor(base, f.id));
  const minTotal = Math.min(...totals);
  const melhorPrecoFornecedorId =
    fornecedores[totals.indexOf(minTotal)]?.id ?? fornecedores[0]?.id;

  const prazos = fornecedores.map((f) => f.prazoEntregaDias);
  const minPrazo = Math.min(...prazos);
  const melhorPrazoFornecedorId =
    fornecedores[prazos.indexOf(minPrazo)]?.id ?? fornecedores[0]?.id;

  return {
    ...base,
    melhorPrecoFornecedorId,
    melhorPrazoFornecedorId,
    fornecedorRecomendadoId: melhorPrecoFornecedorId,
  };
}

export function suggestQuotationNumber(): string {
  const y = new Date().getFullYear();
  const t = Date.now().toString(36).toUpperCase().slice(-4);
  return `COT-${y}-${t}`;
}

export function quotationMapToListRow(q: QuotationMapData): QuotationListRow {
  const totals = q.fornecedores.map((f) => totalPorFornecedor(q, f.id));
  const menorTotal = totals.length ? Math.min(...totals) : 0;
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
}

import type { CotacaoItem, QuotationMapData, QuotationSupplier, QuotationStatus } from "@/types/quotation";
import { suggestQuotationNumber } from "@/utils/quotationManual";

type PdfImportResult = {
  map: QuotationMapData;
  itemCount: number;
};

function todayISO(): string {
  const d = new Date();
  const z = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

function parseIntLoose(s: string): number {
  const t = String(s || "").trim();
  if (!t) return 0;
  // tenta pt-BR: "1.234" ou "1,234"
  const normalized = t.replace(/\./g, "").replace(",", ".");
  const n = Number(normalized.replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? Math.trunc(n) : 0;
}

function normalizeSpaces(s: string): string {
  return String(s || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitLineColumns(line: string): string[] {
  const withPipes = line.includes("|");
  if (withPipes) {
    return line
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);
  }
  // fallback: tenta separar por colunas “quase alinhadas”
  return line
    .split(/\s{2,}/)
    .map((c) => c.trim())
    .filter(Boolean);
}

type ParsedPdfRow = {
  codigo: string;
  produto: string;
  classificacao: string;
  unidade: string;
  quantidade: number;
};

function parseQuotationItemsFromText(text: string): ParsedPdfRow[] {
  const cleaned = normalizeSpaces(text);
  const lines = cleaned
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const headerLike = (l: string) => {
    const u = l.toUpperCase();
    return u.includes("CÓDIGO") || u.includes("CODIGO") || u.includes("PRODUTO") || u.includes("CLASSIFICA");
  };

  const rows: ParsedPdfRow[] = [];
  for (const line of lines) {
    if (headerLike(line)) continue;

    // exige que a linha comece com um número (código do item)
    if (!/^\s*\d+/.test(line)) continue;

    const cols = splitLineColumns(line);
    if (cols.length < 5) continue;

    // Mapeamento (a tua extração/colagem anterior indicou esta ordem)
    // [0]=codigo, [1]=produto, [2]=classificacao, [3]=unidade, [4]=quantidade(aprovacao)
    const codigo = cols[0];
    const produto = cols[1] ?? "";
    const classificacao = cols[2] ?? "";
    const unidade = cols[3] ?? "UN";
    const quantidade = parseIntLoose(cols[4] ?? "0");

    if (!codigo || !produto || quantidade <= 0) continue;

    rows.push({
      codigo: String(codigo).trim(),
      produto: produto.trim(),
      classificacao: classificacao.trim(),
      unidade: unidade.trim() || "UN",
      quantidade,
    });
  }

  // agrupar por código (muitas vezes vem repetido no PDF)
  const byCode = new Map<
    string,
    { codigo: string; produto: string; classificacao: string; unidade: string; quantidade: number; firstIndex: number }
  >();
  rows.forEach((r, idx) => {
    const existing = byCode.get(r.codigo);
    if (!existing) {
      byCode.set(r.codigo, {
        ...r,
        quantidade: r.quantidade,
        firstIndex: idx,
      });
    } else {
      existing.quantidade += r.quantidade;
      // preserva produto/classificacao/unidade da primeira ocorrência
    }
  });

  return [...byCode.values()]
    .sort((a, b) => a.firstIndex - b.firstIndex)
    .map((v) => ({
      codigo: v.codigo,
      produto: v.produto,
      classificacao: v.classificacao,
      unidade: v.unidade,
      quantidade: v.quantidade,
    }));
}

function makePlaceholderSuppliers(mapId: string): QuotationSupplier[] {
  const base: Omit<QuotationSupplier, "id">[] = [
    { nome: "Fornecedor 1 (preencher)", prazoEntregaDias: 0, condicaoPagamento: "—" },
    { nome: "Fornecedor 2 (preencher)", prazoEntregaDias: 0, condicaoPagamento: "—" },
    { nome: "Fornecedor 3 (preencher)", prazoEntregaDias: 0, condicaoPagamento: "—" },
  ];
  return base.map((s, i) => ({
    ...s,
    id: `f-pdf-${mapId}-${i}`,
  }));
}

function buildMapFromParsedItems(params: {
  mapId: string;
  compradorNome: string;
  requisicaoNumero: string;
  titulo: string;
  status: QuotationStatus;
  itens: ParsedPdfRow[];
}): QuotationMapData {
  const suppliers = makePlaceholderSuppliers(params.mapId);
  const fids = suppliers.map((f) => f.id);

  const itens: CotacaoItem[] = params.itens.map((it) => {
    const descricao = it.classificacao
      ? `${it.produto} — ${it.classificacao}`
      : it.produto;
    return {
      id: `i-pdf-${params.mapId}-${it.codigo}`,
      descricao,
      quantidade: it.quantidade,
      unidade: it.unidade || "UN",
      lances: fids.map((fornecedorId) => ({
        fornecedorId,
        // sem VALOR/FRETE no PDF: preenche 0 e o utilizador ajusta manualmente depois
        precoUnitario: 0,
      })),
    };
  });

  return {
    id: params.mapId,
    numero: suggestQuotationNumber(),
    requisicaoNumero: params.requisicaoNumero,
    titulo: params.titulo,
    dataAbertura: todayISO(),
    dataLimite: todayISO(),
    status: params.status,
    compradorNome: params.compradorNome,
    fornecedores: suppliers,
    itens,
  };
}

export function buildQuotationMapFromPdfText(params: {
  pdfText: string;
  pdfFilename: string;
  compradorNome: string;
}): PdfImportResult {
  const itens = parseQuotationItemsFromText(params.pdfText);
  if (itens.length === 0) {
    throw new Error(
      "Não foi possível encontrar itens no PDF. Confirme se o texto extraído contém linhas começando com CÓDIGO do item e a quantidade em APROVAÇÃO.",
    );
  }

  const mapId = `qm-pdf-${Date.now()}`;
  const map = buildMapFromParsedItems({
    mapId,
    compradorNome: params.compradorNome || "Compras",
    requisicaoNumero: "",
    titulo: `Cotação importada — ${params.pdfFilename.replace(/\.[^.]+$/, "")}`,
    status: "em_analise",
    itens,
  });

  return { map, itemCount: itens.length };
}


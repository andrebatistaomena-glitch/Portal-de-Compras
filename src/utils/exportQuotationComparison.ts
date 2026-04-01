import type { QuotationMapData } from "@/types/quotation";
import { labelQuotationStatus } from "@/labels/quotationLabels";
import { totalPorFornecedor } from "@/utils/quotationTotals";

function safeFileSegment(s: string) {
  return s.replace(/[/\\?%*:|"<>]/g, "-").trim() || "cotacao";
}

/** Escapa célula para CSV (separador `;`, compatível com Excel em PT-BR). */
function csvCell(cell: string | number | undefined): string {
  const s = cell === undefined || cell === null ? "" : String(cell);
  if (/[;"\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv(rows: (string | number | undefined)[][]): string {
  const sep = ";";
  return rows.map((row) => row.map(csvCell).join(sep)).join("\r\n");
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Exporta o comparativo para ficheiro **CSV** (abre no Excel sem dependências npm).
 * BOM UTF-8 para acentos corretos no Excel.
 */
export function downloadQuotationComparisonXlsx(data: QuotationMapData) {
  const rows: (string | number | undefined)[][] = [];

  rows.push(["Mapa comparativo de cotações — Certa Procurement"]);
  rows.push([]);
  rows.push(["Cotação", data.numero]);
  rows.push(["Requisição", data.requisicaoNumero]);
  rows.push(["Título", data.titulo]);
  rows.push([
    "Abertura",
    new Date(data.dataAbertura).toLocaleDateString("pt-BR"),
  ]);
  rows.push(["Limite", new Date(data.dataLimite).toLocaleDateString("pt-BR")]);
  rows.push(["Status", labelQuotationStatus(data.status)]);
  rows.push(["Comprador", data.compradorNome]);
  rows.push([]);

  const head: (string | number)[] = [
    "Item",
    "Quantidade",
    "Unidade",
  ];
  data.fornecedores.forEach((f) => {
    head.push(`${f.nome} — preço unitário (R$)`);
    head.push(`${f.nome} — total linha (R$)`);
    head.push(`${f.nome} — melhor preço na linha?`);
  });
  rows.push(head);

  for (const item of data.itens) {
    const row: (string | number | undefined)[] = [
      item.descricao,
      item.quantidade,
      item.unidade,
    ];
    for (const f of data.fornecedores) {
      const l = item.lances.find((x) => x.fornecedorId === f.id);
      const unit = l?.precoUnitario ?? 0;
      const lineTotal = unit * item.quantidade;
      row.push(Number(unit.toFixed(4)));
      row.push(Number(lineTotal.toFixed(2)));
      row.push(l?.melhorPrecoLinha ? "Sim" : "");
    }
    rows.push(row);
  }

  rows.push([]);
  const totalRow: (string | number | undefined)[] = ["Total geral", "", ""];
  for (const f of data.fornecedores) {
    const t = totalPorFornecedor(data, f.id);
    totalRow.push("");
    totalRow.push(Number(t.toFixed(2)));
    totalRow.push(f.id === data.melhorPrecoFornecedorId ? "Menor total" : "");
  }
  rows.push(totalRow);

  const prazoRow: (string | number | undefined)[] = [
    "Prazo prometido (dias úteis)",
    "",
    "",
  ];
  for (const f of data.fornecedores) {
    prazoRow.push("");
    prazoRow.push(f.prazoEntregaDias);
    prazoRow.push(f.id === data.melhorPrazoFornecedorId ? "Melhor prazo" : "");
  }
  rows.push(prazoRow);

  rows.push([]);
  const payRow: (string | number | undefined)[] = [
    "Condição de pagamento",
    "",
    "",
  ];
  for (const f of data.fornecedores) {
    payRow.push("");
    payRow.push(f.condicaoPagamento);
    payRow.push("");
  }
  rows.push(payRow);

  const freightTypeRow: (string | number | undefined)[] = ["Frete", "", ""];
  for (const f of data.fornecedores) {
    freightTypeRow.push("");
    freightTypeRow.push(f.freteTipo === "fob" ? "FOB" : "CIF");
    freightTypeRow.push("");
  }
  rows.push(freightTypeRow);

  const freightValueRow: (string | number | undefined)[] = ["Valor frete (R$)", "", ""];
  for (const f of data.fornecedores) {
    freightValueRow.push("");
    freightValueRow.push(f.freteTipo === "fob" ? Number((f.freteValor ?? 0).toFixed(2)) : "Incluso");
    freightValueRow.push("");
  }
  rows.push(freightValueRow);

  const csv = "\ufeff" + toCsv(rows);
  const name = `comparativo_${safeFileSegment(data.numero)}.csv`;
  triggerDownload(name, csv, "text/csv;charset=utf-8");
}

/** Ativa estilos de impressão (classe no body) e abre o diálogo de impressão. */
export function printQuotationComparisonView() {
  document.body.classList.add("cp-printQuotations");
  const done = () => {
    document.body.classList.remove("cp-printQuotations");
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
}

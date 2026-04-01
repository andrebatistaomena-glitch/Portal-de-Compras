import type { QuotationMapData } from "@/types/quotation";

function freightChargeForSupplier(q: QuotationMapData, fornecedorId: string): number {
  const supplier = q.fornecedores.find((f) => f.id === fornecedorId);
  if (!supplier) return 0;
  const tipo = supplier.freteTipo ?? "cif";
  if (tipo !== "fob") return 0;
  const frete = Number(supplier.freteValor ?? 0);
  return Number.isFinite(frete) && frete > 0 ? frete : 0;
}

export function totalPorFornecedor(q: QuotationMapData, fornecedorId: string): number {
  let t = 0;
  for (const item of q.itens) {
    const l = item.lances.find((x) => x.fornecedorId === fornecedorId);
    if (l) t += l.precoUnitario * item.quantidade;
  }
  return t + freightChargeForSupplier(q, fornecedorId);
}

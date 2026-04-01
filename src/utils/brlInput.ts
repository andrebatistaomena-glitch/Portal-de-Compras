/**
 * Interpreta texto digitado como valor monetário (pt-BR: vírgula decimal, ponto milhar).
 */
export function parseBRLInput(raw: string): number {
  const s = raw.trim().replace(/\s/g, "");
  if (!s) return 0;
  let t = s.replace(/[^\d.,-]/g, "");
  if (!t) return 0;

  if (t.includes(",") && t.includes(".")) {
    if (t.lastIndexOf(",") > t.lastIndexOf(".")) {
      t = t.replace(/\./g, "").replace(",", ".");
    } else {
      t = t.replace(/,/g, "");
    }
  } else if (t.includes(",")) {
    t = t.replace(",", ".");
  }

  const n = Number(t);
  return Number.isFinite(n) ? n : 0;
}

/** Formata número para exibição no rascunho (pt-BR, 2 casas). */
export function formatBRLDraft(value: number): string {
  if (!Number.isFinite(value) || value === 0) return "";
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

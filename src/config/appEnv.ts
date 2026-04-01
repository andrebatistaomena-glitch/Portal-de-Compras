/**
 * Variáveis de ambiente (Vite).
 * O produto assume API real; mantemos as funções para compatibilidade de imports.
 */

export function isAuthApiEnabled(): boolean {
  return true;
}

export function showQuotationDemos(): boolean {
  return import.meta.env.VITE_SHOW_QUOTATION_DEMOS === "true";
}

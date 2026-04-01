export const DEFAULT_SUPPLIERS = ["KALUNGA", "FORNECEDOR 2"];

export function money(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value || 0));
}

export function safeNum(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function getMinInfo(row, suppliers) {
  let min = Infinity;
  let winner = "-";

  for (const supplier of suppliers) {
    const value = Number(row.prices?.[supplier] ?? 0);
    if (value > 0 && value < min) {
      min = value;
      winner = supplier;
    }
  }

  if (!isFinite(min)) {
    return { minUnit: 0, minTotal: 0, winner: "-" };
  }

  const qty = Number(row.qtd || 0);

  return {
    minUnit: min,
    minTotal: min * qty,
    winner,
  };
}

export function getInitialSuppliers() {
  return [...DEFAULT_SUPPLIERS];
}

export function getInitialRows() {
  return [
    {
      produto: "",
      qtd: 1,
      unidade: "UN",
      prices: {
        KALUNGA: 0,
        "FORNECEDOR 2": 0,
      },
    },
  ];
}
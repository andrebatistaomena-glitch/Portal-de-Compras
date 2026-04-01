export const UNIT_DB = {
  Certacon: { empresa: "1N2R CONSULTORIA E PLANEJAMENTO TRIBUTÁRIO LTDA – FILIAL", cnpj: "11.412.246/0002-78", endereco: "CAMPEVAS, 79, PERDIZES, São Paulo - SP, CEP: 05016010", horario: "Horário de Entrega: 08h00 as 16h00" },
  Minerva: { empresa: "1N2R CONSULTORIA E PLANEJAMENTO TRIBUTÁRIO LTDA – FILIAL", cnpj: "11.412.246/0002-78", endereco: "R. Minerva, 484 - Perdizes, São Paulo - SP, 05007-032", horario: "Horário de Entrega: 08h00 as 16h00" },
  "Brainskills MG": { empresa: "BRAINSKILLS MG ASSESSORIA EM DESENVOLVIMENTO HUMANO LTDA", cnpj: "54.385.467/0001-26", endereco: "RUA ESPIRITO SANTO - 1275 - ANDAR 6, LOURDES - BELO HORIZONTE - MG, 30160-035", horario: "" },
  "Brainskills BF": { empresa: "BRAINSKILLS BF ASSESSORIA EM DESENVOLVIMENTO HUMANO LTDA", cnpj: "59.673.865/0001-61", endereco: "AV MARQ DE SAO VICENTE - 121 - ANDAR 17 CONJ 1702 BLOCO B, VARZEA DA BARRA FUNDA - SÃO PAULO - SP, 01139-001", horario: "Entrega: 14h00 as 16h00" },
  "Brainskills Mogi Prédio": { empresa: "ANDREIA LUISA KLUMPP SERVIÇOS DE PSICOLOGIA", cnpj: "36.620.042/0001-72", endereco: "VEREADOR NARCISO YAGUE GUIMARAES, 1145, CENTRO CIVICO, Mogi das Cruzes - SP, CEP: 08780000", horario: "" },
  "Brainskills Mogi Casa": { empresa: "ANDREIA LUISA KLUMPP SERVIÇOS DE PSICOLOGIA", cnpj: "36.620.042/0001-72", endereco: "Rua Barão de Jaceguai - 1495, Carmo - Mogi das Cruzes – SP, 08780-100", horario: "" },
  "Brainskills Osasco": { empresa: "PRO SAUDE CLINICA DE PSICOLOGIA E BEM ESTAR LTDA", cnpj: "37.519.974/0001-96", endereco: "Av Franz Vogeli – 303, Continental - Torre 2 SALA 910 E 911, 06020-190", horario: "" },
  Certasky: { empresa: "CERTASKY TECNOLOGIA LTDA", cnpj: "56.963.397/0001-71", endereco: "AV MARQ DE SAO VICENTE - 121 - 14 andar CONJ 1401 SALA 01 BLOCO B, VARZEA DA BARRA FUNDA - SÃO PAULO - SP, 01139-001", horario: "Horario de Entrega: 14h00 as 16h00" },
};

export const CAMPUSES = ["Certacon", "Minerva", "Certasky", "Brainskills BF", "Brainskills MG", "Brainskills Mogi Casa", "Brainskills Mogi Prédio", "Brainskills Osasco"];

const DEFAULT_ORDER_KEYS = ["codigo_do_item", "produto", "classificacao", "unida", "quantidade"];

export function normalize(s) {
  return String(s || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .replace(/[^\w\s]/g, "");
}

export function toText(v) {
  return v === null || v === undefined ? "" : String(v).trim();
}

function sortAZ(a, b) {
  return a.localeCompare(b, "pt-BR", { sensitivity: "base" });
}

function findColIndex(headers, candidates) {
  const map = {};
  headers.forEach((h, i) => (map[normalize(h)] = i));
  for (const c of candidates) {
    const idx = map[normalize(c)];
    if (idx !== undefined) return idx;
  }
  return -1;
}

export function parseClipboardTSV(text) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .filter((l) => l.trim() !== "");
  if (lines.length === 0) return { rows: [], usedHeader: false };

  const rows = lines.map((line) => line.split("\t").map((v) => toText(v)));
  const first = rows[0].join(" | ");
  const looksHeader =
    normalize(first).includes("produto") ||
    normalize(first).includes("quantidade") ||
    normalize(first).includes("codigo");

  if (looksHeader) {
    const headers = rows[0];
    const dataRows = rows.slice(1);
    const idx = {
      codigo: findColIndex(headers, ["CÓDIGO DO ITEM", "CODIGO DO ITEM", "CÓDIGO", "CODIGO"]),
      produto: findColIndex(headers, ["PRODUTO", "DESCRIÇÃO", "DESCRICAO", "ITEM"]),
      classificacao: findColIndex(headers, ["CLASSIFICAÇÃO", "CLASSIFICACAO", "CATEGORIA"]),
      unida: findColIndex(headers, ["UNIDA", "UNID", "UNIDADE", "UM", "U.M."]),
      quantidade: findColIndex(headers, ["QUANTIDADE APROVADA", "QUANTIDADE", "QTD", "QTD APROVADA"]),
    };
    const mapped = dataRows.map((r, i) => ({
      codigo_do_item: r[idx.codigo] ?? "",
      produto: r[idx.produto] ?? "",
      classificacao: r[idx.classificacao] ?? "",
      unida: r[idx.unida] ?? "",
      quantidade: r[idx.quantidade] ?? "",
      fornecedor: "",
      previsao: "",
      provisionamento: "",
      valor: "",
      frete: "",
      valor_total: "",
      status: "Pendente",
      __srcIndex: i,
    }));
    return { rows: mapped, usedHeader: true };
  }

  const mapped = rows.map((r, i) => {
    const obj = {
      fornecedor: "",
      previsao: "",
      provisionamento: "",
      valor: "",
      frete: "",
      valor_total: "",
      status: "Pendente",
      __srcIndex: i,
    };
    DEFAULT_ORDER_KEYS.forEach((k, j) => (obj[k] = r[j] ?? ""));
    return obj;
  });
  return { rows: mapped, usedHeader: false };
}

export function parseNumberPtBr(v) {
  const t = toText(v);
  if (!t) return 0;
  let s = t.replace(/[R$\s]/g, "");
  if (s.includes(",")) {
    s = s.replace(/\./g, "").replace(",", ".");
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

export function formatPtBr(n) {
  if (!Number.isFinite(n)) return "";
  return n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function keyFor(unit, month) {
  const mes = month || "sem-mes";
  const unidade = unit || "sem-unidade";
  return `PEDIDO_CERTACON::${mes}::${unidade}`;
}

export function getUnitData(unitName) {
  return UNIT_DB[unitName] || { empresa: "", cnpj: "", endereco: "", horario: "" };
}

export function csvEscape(v) {
  const s = toText(v);
  if (/[;"\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function isComprado(status) {
  return normalize(status) === "comprado";
}

export function computeValorTotal(row) {
  const qtd = parseNumberPtBr(row.quantidade);
  const val = parseNumberPtBr(row.valor);
  const fre = parseNumberPtBr(row.frete);
  const total = qtd * val + fre;
  row.valor_total = total ? formatPtBr(total) : "";
  return total;
}

export function sortByClassificacaoStable(rows) {
  return [...rows].sort((a, b) => {
    const ca = normalize(a.classificacao);
    const cb = normalize(b.classificacao);
    const c = sortAZ(ca, cb);
    if (c !== 0) return c;
    const ia = Number(a.__srcIndex ?? 0);
    const ib = Number(b.__srcIndex ?? 0);
    if (ia !== ib) return ia - ib;
    return sortAZ(toText(a.produto), toText(b.produto));
  });
}

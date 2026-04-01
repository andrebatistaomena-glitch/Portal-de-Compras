/**
 * Interpreta linhas de pedidos exportados (ex.: Pedido Certacon) a partir do texto extraído do PDF.
 * Formato esperado: [código] [descrição do produto…] [COPA|LIMPEZA|ESCRITÓRIO|HIGIENE] [unidade de compra] [quantidade]
 * A análise é feita da direita para a esquerda para não confundir "310 ml" (produto) com classificação.
 */

export type ParsedPedidoRow = {
  codigo_do_item: string;
  produto: string;
  classificacao: string;
  unida: string;
  quantidade: string;
  fornecedor: string;
  previsao: string;
  provisionamento: string;
  valor: string;
  frete: string;
  valor_total: string;
  status: string;
};

const CLASS_KEYS = new Set(["COPA", "LIMPEZA", "ESCRITORIO", "HIGIENE"]);

/** Unidades de compra (último token antes da quantidade), sem confundir com ml do produto. */
const PURCHASE_UNITS = new Set([
  "UNIDADE",
  "UNID",
  "UN",
  "CAIXA",
  "CX",
  "PACOTE",
  "PC",
  "PCT",
  "FARDO",
  "ROLO",
  "BOBINA",
  "DUZIA",
  "DÚZIA",
  "BLOCO",
  "SACO",
  "SACOS",
  "FOLHA",
  "FOLHAS",
  "PAR",
  "PARES",
  "LATA",
  "LATAS",
  "FRASCO",
  "BISNAGA",
  "PAC",
  "KG",
  "L",
  "LT",
  "ML",
  "CM",
  "METRO",
  "METROS",
  "LITRO",
  "LITROS",
  "MILILITRO",
  "MILILITROS",
  "GRAMA",
  "GRAMAS",
]);

function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function normTok(t: string): string {
  return stripAccents(t)
    .toUpperCase()
    .replace(/[^A-Z0-9À-ÿ]/g, "");
}

function normalizePurchaseUnit(t: string): string {
  return normTok(t);
}

function normalizeClassToken(t: string): string | null {
  const n = normTok(t);
  if (n === "ESCRITORIO") return "ESCRITORIO";
  if (CLASS_KEYS.has(n)) return n;
  return null;
}

/** Rótulo exibido (com acento em ESCRITÓRIO). */
function displayClass(key: string): string {
  if (key === "ESCRITORIO") return "ESCRITÓRIO";
  return key;
}

function shouldSkipLine(line: string): boolean {
  const u = line.toUpperCase();
  if (!line.trim()) return true;
  if (/^--\s*\d+\s+OF\s+\d+\s*--$/i.test(line)) return true;
  if (/^PEDIDO\s+CERTACON/i.test(line)) return true;
  if (/CÓDIGO\s+DO\s+ITEM/i.test(line) || /CODIGO\s+DO\s+ITEM/i.test(line)) return true;
  if (/^PRODUTO\s+CLASSIF/i.test(u)) return true;
  if (/^APROVADA/i.test(u)) return true;
  return false;
}

function findLastIntegerIndex(tokens: string[]): number {
  for (let i = tokens.length - 1; i >= 0; i--) {
    if (/^\d+$/.test(tokens[i])) return i;
  }
  return -1;
}

function parseLine(line: string): ParsedPedidoRow | null {
  const tokens = line.split(/\s+/).filter(Boolean);
  if (tokens.length < 4) return null;

  const idxQty = findLastIntegerIndex(tokens);
  if (idxQty < 2) return null;

  const unitTok = tokens[idxQty - 1];
  const pu = normalizePurchaseUnit(unitTok);
  if (!PURCHASE_UNITS.has(pu)) return null;

  const classTok = tokens[idxQty - 2];
  const cls = normalizeClassToken(classTok);
  if (!cls) return null;

  const head = tokens.slice(0, idxQty - 2);
  if (head.length === 0) return null;

  let codigo_do_item = "";
  let produto: string;
  if (/^\d+$/.test(head[0])) {
    codigo_do_item = head[0];
    produto = head.slice(1).join(" ").trim();
  } else {
    produto = head.join(" ").trim();
  }

  if (!produto && !codigo_do_item) return null;

  return {
    codigo_do_item,
    produto,
    classificacao: displayClass(cls),
    unida: unitTok,
    quantidade: tokens[idxQty],
    fornecedor: "",
    previsao: "",
    provisionamento: "",
    valor: "",
    frete: "",
    valor_total: "",
    status: "Pendente",
  };
}

/**
 * Junta linhas que o PDF partiu no meio (sem código no início da segunda parte).
 */
function mergeBrokenLines(lines: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (shouldSkipLine(line)) continue;

    const parsed = parseLine(line);
    if (parsed) {
      out.push(line);
      continue;
    }

    // Linha sem código mas com padrão produto + class + unid + qtd
    if (out.length > 0 && !/^\d+\s/.test(line)) {
      const probe = `${out[out.length - 1]} ${line}`;
      if (parseLine(probe)) {
        out[out.length - 1] = probe;
        continue;
      }
    }

    out.push(line);
  }
  return out;
}

export function parsePedidoPdfText(raw: string): ParsedPedidoRow[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const merged = mergeBrokenLines(lines);
  const out: ParsedPedidoRow[] = [];

  for (const line of merged) {
    if (shouldSkipLine(line)) continue;
    const row = parseLine(line);
    if (row) out.push(row);
  }

  return out;
}

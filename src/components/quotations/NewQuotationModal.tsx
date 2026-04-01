import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { QuotationFreightType, QuotationMapData, QuotationStatus } from "@/types/quotation";
import { formatBRLDraft, parseBRLInput } from "@/utils/brlInput";
import {
  buildManualQuotationMap,
  quotationMapToFormDraft,
  suggestQuotationNumber,
} from "@/utils/quotationManual";

export type QuotationModalMode = "create" | "edit";

const STATUS_OPTIONS: { value: QuotationStatus; label: string }[] = [
  { value: "rascunho", label: "Rascunho" },
  { value: "aberta", label: "Aberta" },
  { value: "em_analise", label: "Em análise" },
  { value: "aguardando_resposta", label: "Aguardando resposta" },
  { value: "encerrada", label: "Encerrada" },
  { value: "cancelada", label: "Cancelada" },
];

function todayISO(): string {
  const d = new Date();
  const z = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

type SupplierDraft = {
  nome: string;
  prazo: string;
  condicao: string;
  freteTipo: QuotationFreightType;
  freteValor: string;
};
type ItemDraft = {
  descricao: string;
  quantidade: string;
  unidade: string;
  precos: [string, string, string];
};

const emptySupplier = (): SupplierDraft => ({
  nome: "",
  prazo: "15",
  condicao: "28 DDL",
  freteTipo: "cif",
  freteValor: "0,00",
});

const emptyItem = (): ItemDraft => ({
  descricao: "",
  quantidade: "1",
  unidade: "UN",
  precos: ["", "", ""],
});

export function NewQuotationModal({
  open,
  mode,
  initialMap,
  initialRequisitionNumber,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: QuotationModalMode;
  initialMap: QuotationMapData | null;
  initialRequisitionNumber?: string;
  onClose: () => void;
  onSaved: (map: QuotationMapData, kind: QuotationModalMode) => void | Promise<void>;
}) {
  const { user } = useAuth();
  const [numero, setNumero] = useState("");
  const [requisicaoNumero, setRequisicaoNumero] = useState("");
  const [titulo, setTitulo] = useState("");
  const [dataAbertura, setDataAbertura] = useState(todayISO);
  const [dataLimite, setDataLimite] = useState(todayISO);
  const [status, setStatus] = useState<QuotationStatus>("em_analise");
  const [compradorNome, setCompradorNome] = useState("");
  const [suppliers, setSuppliers] = useState<SupplierDraft[]>([
    emptySupplier(),
    emptySupplier(),
    emptySupplier(),
  ]);
  const [items, setItems] = useState<ItemDraft[]>([emptyItem()]);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [quotationId, setQuotationId] = useState<string | null>(null);

  const requestClose = useCallback(() => {
    if (dirty) {
      const ok = window.confirm(
        "Descartar as alterações desta cotação? Os dados não salvos serão perdidos.",
      );
      if (!ok) return;
    }
    onClose();
  }, [dirty, onClose]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setDirty(false);
    setSaving(false);

    if (mode === "edit" && initialMap) {
      setQuotationId(initialMap.id);
      const d = quotationMapToFormDraft(initialMap);
      setNumero(d.numero);
      setRequisicaoNumero(d.requisicaoNumero);
      setTitulo(d.titulo);
      setDataAbertura(d.dataAbertura);
      setDataLimite(d.dataLimite);
      setStatus(d.status);
      setCompradorNome(d.compradorNome);
      setSuppliers(d.suppliers);
      setItems(d.items);
    } else {
      setQuotationId(null);
      setNumero(suggestQuotationNumber());
      setRequisicaoNumero(initialRequisitionNumber?.trim() ?? "");
      setTitulo("");
      setDataAbertura(todayISO());
      setDataLimite(todayISO());
      setStatus("em_analise");
      setCompradorNome(user?.nome?.trim() ?? "");
      setSuppliers([emptySupplier(), emptySupplier(), emptySupplier()]);
      setItems([emptyItem()]);
    }
  }, [open, mode, initialMap, initialRequisitionNumber, user?.nome]);

  useEffect(() => {
    if (!open || mode !== "create") return;
    const n = user?.nome?.trim();
    if (!n) return;
    setCompradorNome((prev) => (prev === "" ? n : prev));
  }, [open, mode, user?.nome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, requestClose]);

  if (!open) return null;

  const markDirty = () => setDirty(true);

  const updateSupplier = (i: number, patch: Partial<SupplierDraft>) => {
    markDirty();
    setSuppliers((prev) => prev.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  };

  const updateItem = (i: number, patch: Partial<ItemDraft>) => {
    markDirty();
    setItems((prev) => prev.map((row, j) => (j === i ? { ...row, ...patch } : row)));
  };

  const updateItemPreco = (row: number, col: 0 | 1 | 2, v: string) => {
    markDirty();
    setItems((prev) =>
      prev.map((it, j) => {
        if (j !== row) return it;
        const next = [...it.precos] as [string, string, string];
        next[col] = v;
        return { ...it, precos: next };
      }),
    );
  };

  const normalizePrecoOnBlur = (row: number, col: 0 | 1 | 2) => {
    setItems((prev) =>
      prev.map((it, j) => {
        if (j !== row) return it;
        const n = parseBRLInput(it.precos[col]);
        const next = [...it.precos] as [string, string, string];
        next[col] = n > 0 ? formatBRLDraft(n) : "";
        return { ...it, precos: next };
      }),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!titulo.trim()) {
      setError("Informe o título da cotação.");
      return;
    }
    if (!numero.trim()) {
      setError("Informe o número da cotação.");
      return;
    }
    if (!requisicaoNumero.trim()) {
      setError("Informe o número da requisição vinculada.");
      return;
    }
    if (!compradorNome.trim()) {
      setError("Informe o nome do comprador.");
      return;
    }

    if (dataLimite < dataAbertura) {
      setError("A data limite deve ser igual ou posterior à data de abertura.");
      return;
    }

    const fornecedores = suppliers.map((s) => ({
      nome: s.nome.trim(),
      prazoEntregaDias: Math.floor(Number(String(s.prazo).replace(",", ".")) || 0),
      condicaoPagamento: s.condicao.trim(),
      freteTipo: s.freteTipo,
      freteValor: parseBRLInput(s.freteValor),
    }));

    if (fornecedores.some((f) => !f.nome)) {
      setError("Preencha o nome dos três fornecedores.");
      return;
    }
    if (fornecedores.some((f) => f.prazoEntregaDias < 0)) {
      setError("Prazo de entrega (dias) não pode ser negativo.");
      return;
    }
    if (fornecedores.some((f) => f.freteValor < 0)) {
      setError("Frete não pode ser negativo.");
      return;
    }

    const parsedItems = items
      .map((it) => ({
        descricao: it.descricao.trim(),
        quantidade: Number(String(it.quantidade).replace(",", ".")) || 0,
        unidade: it.unidade.trim() || "UN",
        precos: it.precos.map((p) => parseBRLInput(p)) as [number, number, number],
      }))
      .filter((it) => it.descricao.length > 0);

    if (!parsedItems.length) {
      setError("Inclua ao menos um item com descrição.");
      return;
    }
    if (parsedItems.some((it) => it.quantidade <= 0)) {
      setError("Quantidade deve ser maior que zero em todos os itens preenchidos.");
      return;
    }
    if (parsedItems.some((it) => it.precos.some((p) => p < 0))) {
      setError("Preços unitários não podem ser negativos.");
      return;
    }

    const id =
      mode === "edit" && quotationId
        ? quotationId
        : typeof crypto !== "undefined" && crypto.randomUUID
          ? `qm-${crypto.randomUUID()}`
          : `qm-${Date.now()}`;

    const map = buildManualQuotationMap({
      id,
      numero: numero.trim(),
      requisicaoNumero: requisicaoNumero.trim(),
      titulo: titulo.trim(),
      dataAbertura,
      dataLimite,
      status,
      compradorNome: compradorNome.trim(),
      fornecedores,
      itens: parsedItems.map((it) => ({
        descricao: it.descricao,
        quantidade: it.quantidade,
        unidade: it.unidade,
        precos: [...it.precos],
      })),
    });

    setSaving(true);
    try {
      await Promise.resolve(onSaved(map, mode));
      setDirty(false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível guardar a cotação.");
    } finally {
      setSaving(false);
    }
  };

  const title = mode === "edit" ? "Editar cotação (manual)" : "Nova cotação (manual)";

  return (
    <>
      <button type="button" className="cp-modalScrim" aria-label="Fechar" onClick={requestClose} />
      <div
        className="cp-modal cp-modal--wide cp-qoNewModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="newQuotationTitle"
      >
        <header className="cp-modalHead">
          <div>
            <h2 id="newQuotationTitle">{title}</h2>
            <p className="cp-qoNewModalSub">
              Use vírgula ou ponto nos valores (ex.: 1.234,56 ou 1234,56). No futuro, este fluxo será
              automatizado a partir da requisição e das respostas dos fornecedores. Em frete, use CIF
              (incluso) ou FOB (à parte).
            </p>
          </div>
          <button type="button" className="cp-drawerClose" onClick={requestClose}>
            ×
          </button>
        </header>
        <form className="cp-modalBody cp-qoNewModalBody" onSubmit={handleSubmit}>
          {error ? (
            <div className="cp-qoNewModalError" role="alert">
              {error}
            </div>
          ) : null}

          <div className="cp-qoNewGrid">
            <label className="cp-qoNewField">
              Número da cotação
              <input
                className="cp-input"
                value={numero}
                onChange={(e) => {
                  markDirty();
                  setNumero(e.target.value);
                }}
                required
              />
            </label>
            <label className="cp-qoNewField">
              Requisição
              <input
                className="cp-input"
                value={requisicaoNumero}
                onChange={(e) => {
                  markDirty();
                  setRequisicaoNumero(e.target.value);
                }}
                placeholder="REQ-2026-0000"
                required
              />
            </label>
            <label className="cp-qoNewField cp-qoNewField--span2">
              Título
              <input
                className="cp-input"
                value={titulo}
                onChange={(e) => {
                  markDirty();
                  setTitulo(e.target.value);
                }}
                placeholder="Ex.: Peças MRO — linha de embalagem"
                required
              />
            </label>
            <label className="cp-qoNewField">
              Abertura
              <input
                type="date"
                className="cp-input"
                value={dataAbertura}
                onChange={(e) => {
                  markDirty();
                  setDataAbertura(e.target.value);
                }}
              />
            </label>
            <label className="cp-qoNewField">
              Limite
              <input
                type="date"
                className="cp-input"
                value={dataLimite}
                onChange={(e) => {
                  markDirty();
                  setDataLimite(e.target.value);
                }}
              />
            </label>
            <label className="cp-qoNewField">
              Status
              <select
                className="cp-input"
                value={status}
                onChange={(e) => {
                  markDirty();
                  setStatus(e.target.value as QuotationStatus);
                }}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="cp-qoNewField">
              Comprador
              <input
                className="cp-input"
                value={compradorNome}
                onChange={(e) => {
                  markDirty();
                  setCompradorNome(e.target.value);
                }}
                required
              />
            </label>
          </div>

          <h3 className="cp-qoNewSectionTitle">Fornecedores (3 colunas no mapa)</h3>
          <div className="cp-qoNewSuppliers">
            {suppliers.map((s, i) => (
              <div key={i} className="cp-qoNewSupplierCard">
                <div className="cp-qoNewSupplierHead">Fornecedor {i + 1}</div>
                <label className="cp-qoNewField">
                  Nome
                  <input
                    className="cp-input"
                    value={s.nome}
                    onChange={(e) => updateSupplier(i, { nome: e.target.value })}
                    placeholder="Razão social"
                  />
                </label>
                <label className="cp-qoNewField">
                  Prazo (dias)
                  <input
                    className="cp-input"
                    inputMode="numeric"
                    value={s.prazo}
                    onChange={(e) => updateSupplier(i, { prazo: e.target.value })}
                  />
                </label>
                <label className="cp-qoNewField">
                  Condição de pagamento
                  <input
                    className="cp-input"
                    value={s.condicao}
                    onChange={(e) => updateSupplier(i, { condicao: e.target.value })}
                  />
                </label>
                <label className="cp-qoNewField">
                  Frete
                  <select
                    className="cp-input"
                    value={s.freteTipo}
                    onChange={(e) =>
                      updateSupplier(i, { freteTipo: e.target.value as QuotationFreightType })
                    }
                  >
                    <option value="cif">CIF (incluso)</option>
                    <option value="fob">FOB (à parte)</option>
                  </select>
                </label>
                <label className="cp-qoNewField">
                  Valor frete (R$)
                  <input
                    className="cp-input"
                    inputMode="decimal"
                    value={s.freteValor}
                    onChange={(e) => updateSupplier(i, { freteValor: e.target.value })}
                    onBlur={() =>
                      updateSupplier(i, { freteValor: formatBRLDraft(parseBRLInput(s.freteValor)) })
                    }
                    placeholder="0,00"
                    title="Frete total do fornecedor para esta cotação"
                  />
                </label>
              </div>
            ))}
          </div>

          <div className="cp-qoNewItemsHead">
            <h3 className="cp-qoNewSectionTitle">Itens e preços unitários (R$)</h3>
            <button
              type="button"
              className="cp-btn cp-btn--secondary cp-btn--sm"
              onClick={() => {
                markDirty();
                setItems((prev) => [...prev, emptyItem()]);
              }}
            >
              + Item
            </button>
          </div>

          <div className="cp-qoNewItemsTableWrap">
            <table className="cp-qoNewItemsTable">
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Qtd</th>
                  <th>Un.</th>
                  <th>Preço F1</th>
                  <th>Preço F2</th>
                  <th>Preço F3</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((row, ri) => (
                  <tr key={ri}>
                    <td>
                      <input
                        className="cp-input cp-input--sm"
                        value={row.descricao}
                        onChange={(e) => updateItem(ri, { descricao: e.target.value })}
                        placeholder="Descrição do item"
                      />
                    </td>
                    <td>
                      <input
                        className="cp-input cp-input--sm"
                        inputMode="decimal"
                        value={row.quantidade}
                        onChange={(e) => updateItem(ri, { quantidade: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className="cp-input cp-input--sm"
                        value={row.unidade}
                        onChange={(e) => updateItem(ri, { unidade: e.target.value })}
                      />
                    </td>
                    {[0, 1, 2].map((ci) => (
                      <td key={ci}>
                        <input
                          className="cp-input cp-input--sm"
                          inputMode="decimal"
                          value={row.precos[ci as 0 | 1 | 2]}
                          onChange={(e) => updateItemPreco(ri, ci as 0 | 1 | 2, e.target.value)}
                          onBlur={() => normalizePrecoOnBlur(ri, ci as 0 | 1 | 2)}
                          placeholder="0,00"
                          title="Valor em reais (pt-BR)"
                        />
                      </td>
                    ))}
                    <td>
                      {items.length > 1 ? (
                        <button
                          type="button"
                          className="cp-btn cp-btn--ghost cp-btn--sm"
                          onClick={() => {
                            markDirty();
                            setItems((prev) => prev.filter((_, j) => j !== ri));
                          }}
                        >
                          Remover
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cp-qoNewModalActions">
            <button type="button" className="cp-btn cp-btn--secondary" onClick={requestClose}>
              Cancelar
            </button>
            <button type="submit" className="cp-btn cp-btn--primary" disabled={saving}>
              {saving ? "A guardar…" : mode === "edit" ? "Salvar alterações" : "Salvar e ver no mapa"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

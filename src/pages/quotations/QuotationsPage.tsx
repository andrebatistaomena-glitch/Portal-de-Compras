import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  NewQuotationModal,
  type QuotationModalMode,
} from "@/components/quotations/NewQuotationModal";
import { QuotationComparison } from "@/components/quotations/QuotationComparison";
import { QuotationStatusBadge } from "@/components/quotations/QuotationStatusBadge";
import { useQuotationsCatalog } from "@/hooks/useQuotationsCatalog";
import { useAuth } from "@/contexts/AuthContext";
import type { QuotationMapData } from "@/types/quotation";
import { formatBRL } from "@/utils/format";
import { extractPdfTextLines } from "@/utils/extractPdfText";
import { buildQuotationMapFromPdfText } from "@/utils/quotationPdfImport";
import "@/styles/quotations.css";

type View = "lista" | "mapa";

export function QuotationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState<View>("lista");
  const { user } = useAuth();
  const {
    manualMaps,
    demoMaps,
    allMaps,
    listEntries,
    demosOn,
    useApi,
    loading,
    error,
    refreshFromApi,
    persistAppend,
    persistUpdate,
    persistRemove,
  } = useQuotationsCatalog();

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<QuotationModalMode>("create");
  const [editTarget, setEditTarget] = useState<QuotationMapData | null>(null);
  const [initialRequisitionNumber, setInitialRequisitionNumber] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [pdfImporting, setPdfImporting] = useState(false);
  const [pdfImportError, setPdfImportError] = useState<string | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (allMaps.length === 0) {
      setSelectedId("");
      return;
    }
    if (!selectedId || !allMaps.some((m) => m.id === selectedId)) {
      setSelectedId(allMaps[0].id);
    }
  }, [allMaps, selectedId]);

  const selectedMap = allMaps.find((q) => q.id === selectedId) ?? null;
  const requisicaoNumeroParam = (searchParams.get("requisicaoNumero") ?? "").trim();

  useEffect(() => {
    if (!requisicaoNumeroParam || loading) return;

    const normalized = requisicaoNumeroParam.toLowerCase();
    const match = allMaps.find((m) => m.requisicaoNumero.trim().toLowerCase() === normalized);

    if (match) {
      setSelectedId(match.id);
      setView("mapa");
      setFormOpen(false);
      setEditTarget(null);
      setInitialRequisitionNumber("");
    } else {
      setFormMode("create");
      setEditTarget(null);
      setInitialRequisitionNumber(requisicaoNumeroParam);
      setFormOpen(true);
    }

    const next = new URLSearchParams(searchParams);
    next.delete("requisicaoNumero");
    setSearchParams(next, { replace: true });
  }, [allMaps, loading, requisicaoNumeroParam, searchParams, setSearchParams]);

  const openCreate = () => {
    setFormMode("create");
    setEditTarget(null);
    setInitialRequisitionNumber("");
    setFormOpen(true);
  };

  const openEdit = (map: QuotationMapData) => {
    setFormMode("edit");
    setEditTarget(map);
    setFormOpen(true);
  };

  const handleSaved = async (map: QuotationMapData, kind: QuotationModalMode) => {
    if (kind === "edit") {
      await persistUpdate(map);
    } else {
      await persistAppend(map);
    }
    setSelectedId(map.id);
    setView("mapa");
  };

  async function handleImportPdfFile(file: File) {
    setPdfImporting(true);
    setPdfImportError(null);
    try {
      const pdfData = await file.arrayBuffer();
      const pdfText = await extractPdfTextLines(pdfData);
      const compradorNome = user?.nome?.trim() || "Compras";

      const { map } = buildQuotationMapFromPdfText({
        pdfText,
        pdfFilename: file.name,
        compradorNome,
      });

      await persistAppend(map);
      setSelectedId(map.id);
      setView("mapa");
    } catch (e) {
      setPdfImportError(
        e instanceof Error ? e.message : "Falha ao importar o PDF para o mapa comparativo.",
      );
    } finally {
      setPdfImporting(false);
      if (pdfInputRef.current) pdfInputRef.current.value = "";
    }
  }

  const handleDelete = async (map: QuotationMapData, e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const ok = window.confirm(
      `Eliminar a cotação ${map.numero}?\nEsta ação não pode ser desfeita.`,
    );
    if (!ok) return;
    try {
      const nextManual = manualMaps.filter((m) => m.id !== map.id);
      await persistRemove(map.id);
      if (selectedId === map.id) {
        const merged = [...nextManual, ...demoMaps];
        setSelectedId(merged[0]?.id ?? "");
      }
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Não foi possível eliminar.");
    }
  };

  return (
    <div className="cp-qoPage">
      <header className="cp-qoHeader">
        <div>
          <h1 className="cp-qoTitle">Cotações</h1>
          <p className="cp-qoDesc">
            Mapa comparativo entre fornecedores, destaque de melhor preço e prazo, decisão documentada.
            {useApi ? (
              <>
                {" "}
                As suas cotações ficam <strong>guardadas no servidor</strong> (sessão iniciada).
              </>
            ) : (
              <>
                {" "}
                Modo <strong>offline</strong>: dados só neste navegador até ligar a API (
                <code className="cp-qoInlineCode">VITE_USE_AUTH_API=true</code> +{" "}
                <code className="cp-qoInlineCode">npm run server</code>).
              </>
            )}
            {demosOn ? (
              <>
                {" "}
                Cotações de <strong>exemplo</strong> estão visíveis para demonstração.
              </>
            ) : null}
          </p>
        </div>
        <div className="cp-qoHeaderActions">
          <button type="button" className="cp-qoNewQuoteBtn" onClick={openCreate}>
            + Nova cotação
          </button>
          <button
            type="button"
            className="cp-qoNewQuoteBtn"
            onClick={() => pdfInputRef.current?.click()}
            disabled={pdfImporting}
            title="Importa o PDF e preenche automaticamente os itens do mapa comparativo"
          >
            {pdfImporting ? "Importando…" : "Importar PDF"}
          </button>
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              void handleImportPdfFile(f);
            }}
          />
          <div className="cp-qoTabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={view === "lista"}
              className={`cp-qoTab ${view === "lista" ? "cp-qoTab--active" : ""}`}
              onClick={() => setView("lista")}
            >
              Lista
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "mapa"}
              className={`cp-qoTab ${view === "mapa" ? "cp-qoTab--active" : ""}`}
              onClick={() => setView("mapa")}
            >
              Mapa comparativo
            </button>
          </div>
        </div>
      </header>

      {error ? (
        <div className="cp-qoApiError" role="alert">
          <span>{error}</span>
          {useApi ? (
            <button type="button" className="cp-qoNewQuoteBtn" onClick={() => void refreshFromApi()}>
              Tentar novamente
            </button>
          ) : null}
        </div>
      ) : null}

      {pdfImportError ? (
        <div className="cp-qoApiError" role="alert">
          <span>{pdfImportError}</span>
        </div>
      ) : null}

      <NewQuotationModal
        open={formOpen}
        mode={formMode}
        initialMap={formMode === "edit" ? editTarget : null}
        initialRequisitionNumber={formMode === "create" ? initialRequisitionNumber : undefined}
        onClose={() => {
          setFormOpen(false);
          setEditTarget(null);
          setInitialRequisitionNumber("");
        }}
        onSaved={handleSaved}
      />

      {manualMaps.length === 0 ? (
        <div className="cp-qoEmptyManual">
          <p>
            <strong>Ainda não há cotações suas.</strong> Use <strong>+ Nova cotação</strong> no topo
            para registar fornecedores e preços.
            {useApi ? (
              <> Os dados serão gravados na sua conta após guardar.</>
            ) : (
              <> Ficam guardados neste navegador até migrar para o servidor.</>
            )}
            {demosOn ? <> Há também linhas de exemplo na lista.</> : null}
          </p>
        </div>
      ) : null}

      {view === "lista" ? (
        <div className="cp-qoTableCard">
          {loading ? (
            <p className="cp-qoLoadingBanner">A carregar cotações…</p>
          ) : null}
          <table className="cp-qoListTable">
            <thead>
              <tr>
                <th>Origem</th>
                <th>Cotação</th>
                <th>Requisição</th>
                <th>Abertura</th>
                <th>Limite</th>
                <th>Status</th>
                <th>Fornec.</th>
                <th>Itens</th>
                <th>Menor total</th>
                <th>Comprador</th>
                <th className="cp-qoListActionsCol">Ações</th>
              </tr>
            </thead>
            <tbody>
              {listEntries.length === 0 && !loading ? (
                <tr>
                  <td colSpan={11} className="cp-qoListEmptyCell">
                    Nenhuma cotação na lista. Crie uma com <strong>+ Nova cotação</strong>
                    {demosOn ? "" : " ou ative exemplos de demonstração em desenvolvimento."}
                  </td>
                </tr>
              ) : null}
              {listEntries.map(({ row, source }) => {
                const manualMap = source === "manual" ? manualMaps.find((m) => m.id === row.id) : null;
                return (
                  <tr
                    key={row.id}
                    className="cp-qoListRow"
                    onClick={() => {
                      setSelectedId(row.id);
                      setView("mapa");
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(row.id);
                        setView("mapa");
                      }
                    }}
                  >
                    <td>
                      <span
                        className={
                          source === "manual"
                            ? "cp-qoSourceBadge cp-qoSourceBadge--manual"
                            : "cp-qoSourceBadge cp-qoSourceBadge--mock"
                        }
                      >
                        {source === "manual" ? (useApi ? "Sua" : "Local") : "Exemplo"}
                      </span>
                    </td>
                    <td>
                      <span className="cp-qoNum">{row.numero}</span>
                    </td>
                    <td>{row.requisicaoNumero}</td>
                    <td>{new Date(row.dataAbertura).toLocaleDateString("pt-BR")}</td>
                    <td>{new Date(row.dataLimite).toLocaleDateString("pt-BR")}</td>
                    <td>
                      <QuotationStatusBadge status={row.status} />
                    </td>
                    <td>{row.fornecedoresConvidados}</td>
                    <td>{row.itensCount}</td>
                    <td>{formatBRL(row.menorTotal)}</td>
                    <td>{row.compradorNome}</td>
                    <td className="cp-qoListActionsCol" onClick={(e) => e.stopPropagation()}>
                      {source === "manual" && manualMap ? (
                        <div className="cp-qoListActions">
                          <button
                            type="button"
                            className="cp-btn cp-btn--ghost cp-btn--sm"
                            onClick={() => openEdit(manualMap)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="cp-btn cp-btn--ghost cp-btn--sm cp-qoListBtnDanger"
                            onClick={(ev) => void handleDelete(manualMap, ev)}
                          >
                            Eliminar
                          </button>
                        </div>
                      ) : (
                        <span className="cp-qoListActionsMuted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="cp-qoListFoot">Clique numa linha para abrir o mapa comparativo.</p>
        </div>
      ) : (
        <div className="cp-qoMapPanel">
          {allMaps.length === 0 ? (
            <div className="cp-qoMapEmpty">
              <p>
                Não há cotações para mostrar. Utilize <strong>+ Nova cotação</strong> no topo da página.
              </p>
            </div>
          ) : (
            <>
              <div className="cp-qoMapToolbar no-print">
                <label className="cp-qoSelectLabel">
                  Cotação ativa
                  <select
                    className="cp-input cp-input--sm"
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                  >
                    {manualMaps.length > 0 ? (
                      <optgroup label={useApi ? "As suas cotações" : "Cotações locais"}>
                        {manualMaps.map((q) => (
                          <option key={q.id} value={q.id}>
                            {q.numero} — {q.titulo}
                          </option>
                        ))}
                      </optgroup>
                    ) : null}
                    {demosOn && demoMaps.length > 0 ? (
                      <optgroup label="Exemplos (demonstração)">
                        {demoMaps.map((q) => (
                          <option key={q.id} value={q.id}>
                            {q.numero} — {q.titulo}
                          </option>
                        ))}
                      </optgroup>
                    ) : null}
                  </select>
                </label>
              </div>
              {selectedMap ? <QuotationComparison data={selectedMap} /> : null}
            </>
          )}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CAMPUSES,
  getUnitData,
  parseNumberPtBr,
  formatPtBr,
  toText,
  normalize,
  csvEscape,
  isComprado,
  computeValorTotal,
  sortByClassificacaoStable,
} from "../utils/comprasMensais";
import { getCompras, saveCompras } from "../api";
import { extractPdfTextLines } from "../utils/extractPdfText";
import { parsePedidoPdfText } from "@/utils/parsePedidoPdf";
import { ComprasMensaisItemDrawer } from "@/components/comprasMensais/ComprasMensaisItemDrawer";
import "@/styles/comprasMensais.css";

const LOGO_BASE64 =
  "data:image/png;base64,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";

function getDefaultMonth() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${d.getFullYear()}-${m}`;
}

export default function ComprasMensais() {
  const [campus, setCampus] = useState("Certacon");
  const [chamado, setChamado] = useState("");
  const [fornecedorFilter, setFornecedorFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [month, setMonth] = useState(() => getDefaultMonth());
  const [allRows, setAllRows] = useState([]);
  const [hideBought, setHideBought] = useState(false);
  const [tableFocus, setTableFocus] = useState(false);
  const [status, setStatus] = useState({ msg: "", type: "" });
  const [pdfImporting, setPdfImporting] = useState(false);
  /** Oculta previsão, provisão e frete na grelha; valores ficam no detalhe. */
  const [compactTable, setCompactTable] = useState(false);
  /** Índice em `allRows` do item aberto no painel lateral. */
  const [itemDetailIndex, setItemDetailIndex] = useState(null);
  const lastCampusRef = useRef(campus);
  const pdfInputRef = useRef(null);
  /** Evita que `beforeunload` grave estado React ainda antigo logo após "Limpar" (só este mês/unidade). */
  const lastClearPersistRef = useRef(null);

  const showStatus = useCallback((msg, type) => {
    setStatus({ msg, type: type || "" });
  }, []);
  const hideStatus = useCallback(() => setStatus({ msg: "", type: "" }), []);

  const filteredRows = useMemo(() => {
    const f = normalize(fornecedorFilter);
    const c = normalize(classFilter);
    let list = allRows.slice();
    if (f) list = list.filter((r) => normalize(r.fornecedor).includes(f));
    if (c) list = list.filter((r) => normalize(r.classificacao).includes(c));
    if (hideBought) list = list.filter((r) => !isComprado(r.status));
    return sortByClassificacaoStable(list);
  }, [allRows, fornecedorFilter, classFilter, hideBought]);

  const hasAnyBought = useMemo(() => allRows.some((r) => isComprado(r.status)), [allRows]);

  const meta = useMemo(() => {
    let total = 0;
    filteredRows.forEach((r) => {
      computeValorTotal(r);
      total += parseNumberPtBr(r.valor_total) || 0;
    });
    const totalFormatted = formatPtBr(total) || "0,00";
    return {
      campus,
      chamado: toText(chamado) || "-",
      month: month || "-",
      count: `${filteredRows.length} item(ns)`,
      total: `Total: ${totalFormatted}`,
      totalFormatted,
    };
  }, [campus, chamado, month, filteredRows]);

  const buildPayload = useCallback(
    () => ({
      v: 11,
      mes: month || "",
      unidade: campus || "",
      chamado: toText(chamado) || "",
      fornecedorFiltro: toText(fornecedorFilter) || "",
      classFiltro: toText(classFilter) || "",
      hideBought: !!hideBought,
      rows: allRows,
    }),
    [month, campus, chamado, fornecedorFilter, classFilter, hideBought, allRows]
  );

  const saveToStorage = useCallback(
    async (unit, mes) => {
      try {
        await saveCompras(mes, unit, buildPayload());
        lastClearPersistRef.current = null;
      } catch (e) {
        console.error(e);
        showStatus("Erro ao salvar: " + (e.message || "servidor indisponível"), "err");
      }
    },
    [buildPayload, showStatus]
  );

  const loadFromStorage = useCallback(async (unit, mes) => {
    try {
      const payload = await getCompras(mes, unit);
      return payload;
    } catch (e) {
      console.error(e);
      return null;
    }
  }, []);

  const saveNow = useCallback(
    (silent = true) => {
      saveToStorage(campus, month);
      if (!silent) showStatus("Salvo.", "ok");
    },
    [campus, month, saveToStorage, showStatus]
  );

  const clearScreen = useCallback(() => {
    setFornecedorFilter("");
    setClassFilter("");
    setChamado("");
    setHideBought(false);
    setAllRows([]);
  }, []);

  const loadCurrent = useCallback(
    async (unit, mes) => {
      hideStatus();
      const payload = await loadFromStorage(unit, mes);
      if (!payload) {
        clearScreen();
        return;
      }
      setChamado(payload.chamado || "");
      setFornecedorFilter(payload.fornecedorFiltro || "");
      setClassFilter(payload.classFiltro || "");
      setHideBought(!!payload.hideBought);
      const rows = Array.isArray(payload.rows) ? payload.rows : [];
      rows.forEach((r) => {
        if (!r.status) r.status = "Pendente";
        if (r.frete === undefined) r.frete = "";
        computeValorTotal(r);
      });
      setAllRows(rows);
    },
    [loadFromStorage, hideStatus, clearScreen]
  );

  useEffect(() => {
    loadCurrent(campus, month).catch(() => {});
  }, []);

  useEffect(() => {
    const onBeforeUnload = () => {
      const c = lastClearPersistRef.current;
      const now = Date.now();
      if (
        c &&
        now - c.at < 3000 &&
        c.mes === month &&
        c.unidade === campus
      ) {
        /* Limpar já gravou vazio para este par (mês, unidade); não sobrescrever com buildPayload antigo. */
        return;
      }
      try {
        saveToStorage(campus, month);
      } catch {
        /* ignora falha ao gravar no beforeunload */
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [campus, month, saveToStorage]);

  const scheduleSave = useCallback(() => {
    saveToStorage(campus, month);
  }, [campus, month, saveToStorage]);

  const handleImportPdf = useCallback(
    async (file) => {
      setPdfImporting(true);
      hideStatus();
      try {
        const buf = await file.arrayBuffer();
        const text = await extractPdfTextLines(buf);
        const parsedRows = parsePedidoPdfText(text);
        if (!parsedRows.length) {
          showStatus(
            "Não foi possível identificar itens no PDF. Verifique se o texto contém código, produto, classificação, unidade e aprovação (quantidade).",
            "err",
          );
          return;
        }

        const rows = parsedRows.map((r, i) => ({
          ...r,
          campus,
          chamado: toText(chamado),
          mes: month || "",
          __id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${i}`,
          __srcIndex: i,
        }));
        rows.forEach((r) => computeValorTotal(r));
        setAllRows(rows);
        setHideBought(false);
        await saveToStorage(campus, month);
        showStatus(`PDF importado com sucesso (${rows.length} item(ns)).`, "ok");
      } catch (e) {
        showStatus(
          `Erro ao importar PDF: ${e?.message || "falha inesperada"}`,
          "err",
        );
      } finally {
        setPdfImporting(false);
        if (pdfInputRef.current) pdfInputRef.current.value = "";
      }
    },
    [campus, chamado, month, hideStatus, saveToStorage, showStatus],
  );

  const handleClear = useCallback(async () => {
    const mesAtual = month;
    const unidadeAtual = campus;
    clearScreen();
    // Apenas uma linha na base: (mes, unidade) — não altera outras unidades nem outros meses.
    const emptyPayload = {
      v: 11,
      mes: mesAtual || "",
      unidade: unidadeAtual || "",
      chamado: "",
      fornecedorFiltro: "",
      classFiltro: "",
      hideBought: false,
      rows: [],
    };
    try {
      await saveCompras(mesAtual, unidadeAtual, emptyPayload);
      lastClearPersistRef.current = { mes: mesAtual, unidade: unidadeAtual, at: Date.now() };
      showStatus(
        `Lista limpa para a unidade "${unidadeAtual}" no mês ${mesAtual}. As outras unidades não foram alteradas.`,
        "ok",
      );
    } catch (e) {
      console.error(e);
      showStatus("Erro ao gravar limpeza: " + (e.message || "servidor indisponível"), "err");
    }
  }, [campus, month, clearScreen, showStatus]);

  const handleCampusChange = useCallback(
    async (newCampus) => {
      const prev = lastCampusRef.current;
      const hasSomething = toText(chamado) !== "" || allRows.length > 0;
      if (prev && hasSomething) await saveToStorage(prev, month);
      clearScreen();
      lastCampusRef.current = newCampus;
      setCampus(newCampus);
      const payload = await loadFromStorage(newCampus, month);
      if (payload) {
        setChamado(payload.chamado || "");
        setFornecedorFilter(payload.fornecedorFiltro || "");
        setClassFilter(payload.classFiltro || "");
        setHideBought(!!payload.hideBought);
        const rows = Array.isArray(payload.rows) ? payload.rows : [];
        rows.forEach((r) => {
          if (!r.status) r.status = "Pendente";
          if (r.frete === undefined) r.frete = "";
          computeValorTotal(r);
        });
        setAllRows(rows);
      }
    },
    [month, chamado, allRows.length, clearScreen, loadFromStorage, saveToStorage]
  );

  const handleMonthChange = useCallback(
    async (newMonth) => {
      await saveToStorage(campus, month);
      clearScreen();
      setMonth(newMonth);
      const payload = await loadFromStorage(campus, newMonth);
      if (payload) {
        setChamado(payload.chamado || "");
        setFornecedorFilter(payload.fornecedorFiltro || "");
        setClassFilter(payload.classFiltro || "");
        setHideBought(!!payload.hideBought);
        const rows = Array.isArray(payload.rows) ? payload.rows : [];
        rows.forEach((r) => {
          if (!r.status) r.status = "Pendente";
          if (r.frete === undefined) r.frete = "";
          computeValorTotal(r);
        });
        setAllRows(rows);
      }
    },
    [campus, month, clearScreen, loadFromStorage, saveToStorage]
  );

  const updateRow = useCallback((index, key, value) => {
    setAllRows((prev) => {
      const list = [...prev];
      const row = list[index];
      if (!row) return prev;
      const next = { ...row, [key]: value };
      if (key === "valor" || key === "frete") computeValorTotal(next);
      list[index] = next;
      return list;
    });
    scheduleSave();
  }, [scheduleSave]);

  const closeItemDetail = useCallback(() => setItemDetailIndex(null), []);

  const handleTableRowClick = useCallback((e, globalIndex) => {
    const el = e.target instanceof Element ? e.target : e.target?.parentElement;
    if (el?.closest("input, select, textarea, button, .class-click")) return;
    setItemDetailIndex(globalIndex);
  }, []);

  useEffect(() => {
    if (allRows.length === 0) setItemDetailIndex(null);
  }, [allRows.length]);

  useEffect(() => {
    if (itemDetailIndex == null) return;
    if (itemDetailIndex < 0 || itemDetailIndex >= allRows.length) setItemDetailIndex(null);
  }, [itemDetailIndex, allRows.length]);

  const handleClassClick = useCallback(
    (classificacao) => {
      const v = toText(classificacao);
      if (normalize(classFilter) === normalize(v)) setClassFilter("");
      else setClassFilter(v);
      scheduleSave();
    },
    [classFilter, scheduleSave]
  );

  const handleExport = useCallback(() => {
    hideStatus();
    if (!filteredRows.length) {
      showStatus("Não há itens para exportar.", "err");
      return;
    }
    const headers = [
      "UNIDADE", "MÊS", "CHAMADO",
      "CÓDIGO DO ITEM", "PRODUTO", "CLASSIFICAÇÃO", "UNIDA", "QUANTIDADE APROVADA",
      "FORNECEDOR", "PREVISÃO DE ENTREGA", "PROVISIONAMENTO",
      "VALOR", "FRETE", "VALOR TOTAL", "STATUS",
    ];
    const lines = [headers.join(";")];
    filteredRows.forEach((r) => {
      computeValorTotal(r);
      const line = [
        campus, month, toText(chamado),
        r.codigo_do_item, r.produto, r.classificacao, r.unida, r.quantidade,
        r.fornecedor, r.previsao, r.provisionamento,
        r.valor, r.frete, r.valor_total, r.status,
      ]
        .map(csvEscape)
        .join(";");
      lines.push(line);
    });
    const bom = "\uFEFF";
    const blob = new Blob([bom + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    const safeUn = (campus || "UNIDADE").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "_");
    const safeMes = (month || "MES").replace(/[^\w-]/g, "");
    a.href = URL.createObjectURL(blob);
    a.download = `PEDIDO_${safeUn}_${safeMes}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }, [filteredRows, campus, month, chamado, hideStatus, showStatus]);

  const inferFornecedorDisplay = useCallback(() => {
    if (toText(fornecedorFilter)) return fornecedorFilter;
    const uniques = new Set(filteredRows.map((r) => normalize(r.fornecedor)).filter(Boolean));
    if (uniques.size === 1) return toText(filteredRows[0]?.fornecedor) || "-";
    if (uniques.size > 1) return "Vários (use o filtro)";
    return "-";
  }, [fornecedorFilter, filteredRows]);

  const inferClassDisplay = useCallback(() => {
    if (toText(classFilter)) return classFilter;
    const uniques = new Set(filteredRows.map((r) => normalize(r.classificacao)).filter(Boolean));
    if (uniques.size === 1) return toText(filteredRows[0]?.classificacao) || "-";
    if (uniques.size > 1) return "Várias (use o filtro)";
    return "-";
  }, [classFilter, filteredRows]);

  const handlePrintPdf = useCallback(async () => {
    hideStatus();
    if (!filteredRows.length) {
      showStatus("Não há itens no filtro para gerar o pedido.", "err");
      return;
    }
    const unidade = campus || "-";
    const mes = month || "-";
    const chamadoStr = toText(chamado) || "-";
    const fornecedorMostrado = inferFornecedorDisplay();
    const classMostrada = inferClassDisplay();
    const u = getUnitData(unidade);

    document.getElementById("pUnidade").textContent = unidade;
    document.getElementById("pMes").textContent = mes;
    document.getElementById("pChamado").textContent = chamadoStr;
    document.getElementById("pFornecedor").textContent = fornecedorMostrado;
    document.getElementById("pClassificacao").textContent = classMostrada;
    document.getElementById("pEmpresa").textContent = u.empresa || "";
    document.getElementById("pCnpj").textContent = u.cnpj ? `CNPJ: ${u.cnpj}` : "";
    document.getElementById("pEndereco").textContent = u.endereco || "";
    document.getElementById("pHorario").textContent = u.horario || "";

    const pTbody = document.getElementById("pTbody");
    pTbody.innerHTML = "";
    let total = 0;
    filteredRows.forEach((r) => {
      computeValorTotal(r);
      total += parseNumberPtBr(r.valor_total);
      const tr = document.createElement("tr");
      [
        toText(r.codigo_do_item),
        toText(r.produto),
        r.classificacao,
        r.unida,
        r.quantidade,
        r.valor,
        r.frete,
        r.valor_total,
      ].forEach((val, idx) => {
        const td = document.createElement("td");
        if (idx === 1) td.className = "prod-cell";
        if (idx >= 5) td.classList.add("right");
        td.textContent = toText(val);
        tr.appendChild(td);
      });
      pTbody.appendChild(tr);
    });
    document.getElementById("pTotal").textContent = formatPtBr(total) || "0,00";
    const img = document.getElementById("pLogo");
    if (img) {
      img.src = LOGO_BASE64;
      await new Promise((resolve) => {
        if (img.complete && img.naturalWidth > 0) resolve();
        else {
          img.onload = resolve;
          img.onerror = resolve;
        }
      });
    }

    const prevTitle = document.title;
    document.title = "Mapa comparativo — Compras mensais";

    document.body.classList.add("compras-print-map");
    let cleaned = false;
    let fallbackTimer = 0;
    const cleanupPrintClass = () => {
      if (cleaned) return;
      cleaned = true;
      document.title = prevTitle;
      document.body.classList.remove("compras-print-map");
      window.removeEventListener("afterprint", cleanupPrintClass);
      window.clearTimeout(fallbackTimer);
    };
    fallbackTimer = window.setTimeout(cleanupPrintClass, 8000);
    window.addEventListener("afterprint", cleanupPrintClass);

    setTimeout(() => window.print(), 80);
  }, [filteredRows, campus, month, chamado, hideStatus, showStatus, inferFornecedorDisplay, inferClassDisplay]);

  const rootClass = tableFocus ? "comprasMensaisRoot table-focus" : "comprasMensaisRoot";

  return (
    <div className={`${rootClass} cp-cmPage`}>
      <button
        type="button"
        className="focus-fab no-print"
        onClick={() => setTableFocus(false)}
        style={{ display: tableFocus ? "block" : "none" }}
      >
        Sair do foco
      </button>

      <div className="comprasMensaisWrap">
        <header className="cp-cmHeader no-print">
          <div>
            <h1 className="cp-cmTitle">Compras mensais</h1>
            <p className="cp-cmDesc">
              Consolidação mensal de compras com importação por PDF, filtros e geração do pedido
              para impressão.
            </p>
          </div>
        </header>

        {status.msg ? (
          <div className={`comprasStatus show ${status.type} no-print`}>
            <div className="comprasStatusRow">
              <span>{status.msg}</span>
              <button type="button" onClick={hideStatus}>
                Fechar
              </button>
            </div>
          </div>
        ) : null}

        <section className="cp-cmToolbarShell no-print">
          <div className="cp-cmFiltersRow">
            <div className="comprasField cp-cmField">
              <label>Unidade</label>
              <select value={campus} onChange={(e) => handleCampusChange(e.target.value)}>
                {CAMPUSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="comprasField cp-cmField">
              <label>Nº Chamado</label>
              <input
                type="text"
                value={chamado}
                onChange={(e) => setChamado(e.target.value)}
                onBlur={scheduleSave}
                placeholder="Ex.: 163285"
              />
            </div>
            <div className="comprasField cp-cmField">
              <label>Filtro por Fornecedor</label>
              <input
                type="text"
                value={fornecedorFilter}
                onChange={(e) => setFornecedorFilter(e.target.value)}
                onBlur={scheduleSave}
                placeholder="Digite para filtrar..."
              />
            </div>
            <div className="comprasField cp-cmField">
              <label>Filtro por Classificação</label>
              <input
                type="text"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                onBlur={scheduleSave}
                placeholder="Digite para filtrar..."
              />
            </div>
            <div className="comprasField cp-cmField">
              <label>Mês</label>
              <input
                type="month"
                value={month}
                onChange={(e) => handleMonthChange(e.target.value)}
              />
            </div>
            <div className="cp-cmFilterEnd">
              <button
                type="button"
                className="cp-cmBtnClear"
                onClick={handleClear}
                title="Limpar filtros e lista desta unidade e deste mês (não altera outras unidades)"
                aria-label="Limpar filtros e lista desta unidade e deste mês"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14zM10 11v6M14 11v6" />
                </svg>
                <span>Limpar</span>
              </button>
              <label className="cp-cmSwitchLabel">
                <span className="cp-cmSwitchText">Ocultar comprados</span>
                <span className="cp-cmSwitch">
                  <input
                    type="checkbox"
                    checked={hideBought}
                    disabled={!hasAnyBought}
                    onChange={(e) => {
                      setHideBought(e.target.checked);
                      scheduleSave();
                    }}
                  />
                  <span className="cp-cmSwitchSlider" aria-hidden />
                </span>
              </label>
            </div>
          </div>

          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              void handleImportPdf(file);
            }}
          />

          <div className="cp-cmPrimaryAction">
            <button type="button" className="cp-cmBtnPdf" onClick={handlePrintPdf}>
              Gerar PDF
            </button>
          </div>

          <div className="cp-cmSecondaryRow">
            <button
              type="button"
              className="cp-cmBtnGhost"
              disabled={pdfImporting}
              onClick={() => pdfInputRef.current?.click()}
              title="Importar itens do PDF"
            >
              {pdfImporting ? "Importando…" : "Importar PDF"}
            </button>
            <button type="button" className="cp-cmBtnGhost" onClick={handleExport}>
              Exportar CSV
            </button>
            <button type="button" className="cp-cmBtnGhost" onClick={() => saveNow(false)}>
              Salvar
            </button>
            <button type="button" className="cp-cmBtnGhost" onClick={() => loadCurrent(campus, month)}>
              Carregar
            </button>
            <button
              type="button"
              className="cp-cmBtnGhost"
              onClick={() => {
                setTableFocus((f) => !f);
                scheduleSave();
              }}
            >
              {tableFocus ? "Sair do foco" : "Ir para tabela"}
            </button>
          </div>
        </section>

        <div className="cp-cmSummaryCard no-print">
          <div className="cp-cmSummaryItem">
            <span className="cp-cmSummaryLabel">Unidade</span>
            <span className="cp-cmSummaryValue">{meta.campus}</span>
          </div>
          <div className="cp-cmSummaryItem">
            <span className="cp-cmSummaryLabel">Mês</span>
            <span className="cp-cmSummaryValue">{meta.month}</span>
          </div>
          <div className="cp-cmSummaryItem">
            <span className="cp-cmSummaryLabel">Itens</span>
            <span className="cp-cmSummaryValue">{filteredRows.length}</span>
          </div>
          <div className="cp-cmSummaryItem cp-cmSummaryItem--emphasis">
            <span className="cp-cmSummaryLabel">Total</span>
            <span className="cp-cmSummaryValue">{meta.totalFormatted}</span>
          </div>
        </div>

        <section className="cp-cmTableCard no-print">
          <div className="cp-cmTableBar">
            <span className="cp-cmTableBarHint">
              Clique na linha para ver previsão, provisão, frete e editar no painel lateral.
            </span>
            <label className="cp-cmCompactToggle">
              <input
                type="checkbox"
                checked={compactTable}
                onChange={(e) => setCompactTable(e.target.checked)}
              />
              <span>Modo compacto</span>
            </label>
          </div>
          <div className="comprasTableWrap">
            <table
              className={`comprasTable ${compactTable ? "comprasTable--compact" : ""}`}
            >
              {compactTable ? (
                <colgroup>
                  <col className="comprasCol comprasCol--code" />
                  <col className="comprasCol comprasCol--prod" />
                  <col className="comprasCol comprasCol--class" />
                  <col className="comprasCol comprasCol--unid" />
                  <col className="comprasCol comprasCol--qtd" />
                  <col className="comprasCol comprasCol--forn" />
                  <col className="comprasCol comprasCol--valor" />
                  <col className="comprasCol comprasCol--total" />
                  <col className="comprasCol comprasCol--status" />
                </colgroup>
              ) : (
                <colgroup>
                  <col className="comprasCol comprasCol--code" />
                  <col className="comprasCol comprasCol--prod" />
                  <col className="comprasCol comprasCol--class" />
                  <col className="comprasCol comprasCol--unid" />
                  <col className="comprasCol comprasCol--qtd" />
                  <col className="comprasCol comprasCol--forn" />
                  <col className="comprasCol comprasCol--previs" />
                  <col className="comprasCol comprasCol--provis" />
                  <col className="comprasCol comprasCol--valor" />
                  <col className="comprasCol comprasCol--frete" />
                  <col className="comprasCol comprasCol--total" />
                  <col className="comprasCol comprasCol--status" />
                </colgroup>
              )}
              <thead>
                <tr>
                  <th>CÓDIGO</th>
                  <th>PRODUTO</th>
                  <th>CLASSIF.</th>
                  <th>UNID.</th>
                  <th>QTD</th>
                  <th>FORNECEDOR</th>
                  {!compactTable ? (
                    <>
                      <th>PREVISÃO</th>
                      <th>PROVIS.</th>
                    </>
                  ) : null}
                  <th>VALOR</th>
                  {!compactTable ? <th>FRETE</th> : null}
                  <th>TOTAL</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={compactTable ? 9 : 12} className="comprasEmpty">
                      Sem itens.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, index) => {
                    const globalIndex = allRows.findIndex(
                      (r) => r === row || (r.__id && row.__id && r.__id === row.__id),
                    );
                    if (globalIndex < 0) return null;
                    const isBought = isComprado(row.status);
                    const prodFull = toText(row.produto);
                    return (
                      <tr
                        key={row.__id || index}
                        className={`comprasDataRow ${isBought ? "row-bought" : ""}`}
                        onClick={(e) => handleTableRowClick(e, globalIndex)}
                      >
                        <td>{toText(row.codigo_do_item)}</td>
                        <td className="comprasProdCell">
                          <span
                            className="comprasProdCellClamp"
                            title={prodFull || undefined}
                          >
                            {prodFull}
                          </span>
                        </td>
                        <td
                          className="class-click"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleClassClick(row.classificacao);
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => e.key === "Enter" && handleClassClick(row.classificacao)}
                        >
                          {toText(row.classificacao)}
                        </td>
                        <td>{toText(row.unida)}</td>
                        <td>{toText(row.quantidade)}</td>
                        <td>
                          <input
                            type="text"
                            className="cell-input"
                            value={toText(row.fornecedor)}
                            onChange={(e) => updateRow(globalIndex, "fornecedor", e.target.value)}
                          />
                        </td>
                        {!compactTable ? (
                          <>
                            <td>
                              <input
                                type="text"
                                className="cell-input"
                                value={toText(row.previsao)}
                                onChange={(e) => updateRow(globalIndex, "previsao", e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="cell-input"
                                value={toText(row.provisionamento)}
                                onChange={(e) =>
                                  updateRow(globalIndex, "provisionamento", e.target.value)
                                }
                              />
                            </td>
                          </>
                        ) : null}
                        <td>
                          <input
                            type="text"
                            className="cell-input right"
                            value={toText(row.valor)}
                            onChange={(e) => updateRow(globalIndex, "valor", e.target.value)}
                          />
                        </td>
                        {!compactTable ? (
                          <td>
                            <input
                              type="text"
                              className="cell-input right"
                              value={toText(row.frete)}
                              onChange={(e) => updateRow(globalIndex, "frete", e.target.value)}
                            />
                          </td>
                        ) : null}
                        <td className="right">{toText(row.valor_total)}</td>
                        <td className="center">
                          <select
                            className="cell-select"
                            value={row.status || "Pendente"}
                            onChange={(e) => {
                              updateRow(globalIndex, "status", e.target.value);
                              if (hideBought && isComprado(e.target.value)) {
                                setHideBought(false);
                              }
                            }}
                          >
                            <option value="Pendente">Pendente</option>
                            <option value="Em aprovação">Em aprovação</option>
                            <option value="Comprado">Comprado</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <ComprasMensaisItemDrawer
          open={itemDetailIndex != null && allRows[itemDetailIndex] != null}
          row={itemDetailIndex != null ? allRows[itemDetailIndex] : null}
          onClose={closeItemDetail}
          onChange={(key, value) => {
            if (itemDetailIndex == null) return;
            updateRow(itemDetailIndex, key, value);
            if (key === "status" && hideBought && isComprado(value)) setHideBought(false);
          }}
        />

        <div id="printArea" className="comprasPrintArea compras-mapa-printRoot">
          <div className="print-card">
            <div className="print-top">
              <div className="print-brand">
                <img id="pLogo" className="print-logo" alt="CERTACON Logo" />
                <div>
                  <div className="print-title">Mapa comparativo</div>
                  <div className="print-sub">Compras mensais — itens conforme filtros da tela</div>
                </div>
              </div>
              <div className="print-meta">
                <div><b>Unidade:</b> <span id="pUnidade">-</span></div>
                <div><b>Mês:</b> <span id="pMes">-</span></div>
                <div><b>Chamado:</b> <span id="pChamado">-</span></div>
                <div><b>Fornecedor:</b> <span id="pFornecedor">-</span></div>
                <div><b>Classificação:</b> <span id="pClassificacao">-</span></div>
                <div><b>Total:</b> <span id="pTotal">0,00</span></div>
              </div>
            </div>
            <div className="print-box">
              <div className="print-box-title">Dados para faturamento e entrega</div>
              <div id="pEmpresa" />
              <div id="pCnpj" />
              <div id="pEndereco" />
              <div id="pHorario" />
            </div>
            <div className="comprasTableWrap" style={{ marginTop: 12 }}>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 95 }}>CÓDIGO</th>
                    <th>PRODUTO</th>
                    <th style={{ width: 110 }}>CLASSIF.</th>
                    <th style={{ width: 70 }}>UNID.</th>
                    <th style={{ width: 70 }}>QTD</th>
                    <th style={{ width: 80 }}>VALOR</th>
                    <th style={{ width: 80 }}>FRETE</th>
                    <th style={{ width: 90 }}>TOTAL</th>
                  </tr>
                </thead>
                <tbody id="pTbody" />
              </table>
            </div>
            <div className="print-note">Favor confirmar prazo de entrega e condições comerciais.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

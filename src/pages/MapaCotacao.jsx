import { useEffect, useMemo, useState } from "react";
import {
  getInitialRows,
  getInitialSuppliers,
  getMinInfo,
  money,
  safeNum,
} from "../utils/cotacao";
import { getCotacoes, saveCotacao } from "../api";

export default function MapaCotacao({
  openedCotacao = null,
  onSaved,
  embedded = false,
  currentUser = null,
}) {
  const [modoCotacao, setModoCotacao] = useState("inicio");
  const [cotacaoNumero, setCotacaoNumero] = useState("000001");
  const [suppliers, setSuppliers] = useState(getInitialSuppliers());
  const [rows, setRows] = useState(getInitialRows());
  const [editingUid, setEditingUid] = useState(null);

  useEffect(() => {
    if (openedCotacao) {
      setModoCotacao("edicao");
      setCotacaoNumero(openedCotacao.id || "000001");
      setSuppliers(openedCotacao.suppliers || getInitialSuppliers());
      setRows(openedCotacao.rows || getInitialRows());
      setEditingUid(openedCotacao.uid || `${openedCotacao.id}_${openedCotacao.data}`);
    } else {
      setModoCotacao("inicio");
      setSuppliers(getInitialSuppliers());
      setRows(getInitialRows());
      setEditingUid(null);
      getCotacoes()
        .then((list) => setCotacaoNumero(String((list?.length || 0) + 1).padStart(6, "0")))
        .catch(() => setCotacaoNumero("000001"));
    }
  }, [openedCotacao]);

  function updateRow(index, field, value) {
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        return {
          ...row,
          [field]: field === "qtd" ? safeNum(value) : value,
        };
      })
    );
  }

  function updatePrice(index, supplier, value) {
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        return {
          ...row,
          prices: {
            ...row.prices,
            [supplier]: safeNum(value),
          },
        };
      })
    );
  }

  function addRow() {
    const prices = Object.fromEntries(suppliers.map((s) => [s, 0]));
    setRows((prev) => [
      ...prev,
      {
        produto: "",
        qtd: 1,
        unidade: "UN",
        prices,
      },
    ]);
  }

  function removeLastRow() {
    setRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev.slice(0, -1);
    });
  }

  function deleteRow(index) {
    setRows((prev) => {
      if (prev.length <= 1) return prev;
      const copy = [...prev];
      copy.splice(index, 1);
      return copy;
    });
  }

  function addSupplier() {
    let newName = `FORNECEDOR ${suppliers.length + 1}`;
    while (suppliers.includes(newName)) {
      newName = `FORNECEDOR ${Math.floor(Math.random() * 1000)}`;
    }

    setSuppliers((prev) => [...prev, newName]);

    setRows((prev) =>
      prev.map((row) => ({
        ...row,
        prices: {
          ...row.prices,
          [newName]: 0,
        },
      }))
    );
  }

  function removeSupplier(index) {
    if (suppliers.length <= 1) return;

    const supplierToRemove = suppliers[index];

    setSuppliers((prev) => prev.filter((_, i) => i !== index));

    setRows((prev) =>
      prev.map((row) => {
        const updatedPrices = { ...row.prices };
        delete updatedPrices[supplierToRemove];
        return {
          ...row,
          prices: updatedPrices,
        };
      })
    );
  }

  function renameSupplier(index, rawName) {
    const newName = rawName.trim();
    if (!newName) return;

    const oldName = suppliers[index];
    if (oldName === newName) return;

    const duplicated = suppliers.some(
      (supplier, i) =>
        i !== index && supplier.toLowerCase() === newName.toLowerCase()
    );

    if (duplicated) {
      alert("Já existe um fornecedor com esse nome.");
      return;
    }

    setSuppliers((prev) => {
      const updated = [...prev];
      updated[index] = newName;
      return updated;
    });

    setRows((prev) =>
      prev.map((row) => {
        const updatedPrices = { ...row.prices };
        updatedPrices[newName] = updatedPrices[oldName] ?? 0;
        delete updatedPrices[oldName];
        return {
          ...row,
          prices: updatedPrices,
        };
      })
    );
  }

  async function novaCotacao() {
    getCotacoes()
      .then((list) => setCotacaoNumero(String((list?.length || 0) + 1).padStart(6, "0")))
      .catch(() => setCotacaoNumero("000001"));
    setSuppliers(getInitialSuppliers());
    setRows(getInitialRows());
    setEditingUid(null);
    setModoCotacao("edicao");
  }

  async function salvarCotacao() {
    const subtotalCalculado = rows.reduce(
      (acc, row) => acc + getMinInfo(row, suppliers).minTotal,
      0
    );

    const payload = {
      uid: editingUid || crypto.randomUUID(),
      id: cotacaoNumero,
      data: new Date().toISOString(),
      suppliers,
      rows,
      subtotal: subtotalCalculado,
      compradorId: currentUser?.id || "",
      compradorNome: currentUser?.nome || "",
    };

    try {
      await saveCotacao(payload);
    } catch (err) {
      alert("Erro ao salvar: " + (err.message || "servidor indisponível"));
      return;
    }

    if (embedded) {
      alert(`Cotação ${payload.id} atualizada com sucesso.`);
      if (onSaved) onSaved(payload);
      return;
    }

    setSuppliers(getInitialSuppliers());
    setRows(getInitialRows());
    setEditingUid(null);
    setModoCotacao("inicio");
    getCotacoes()
      .then((list) => setCotacaoNumero(String((list?.length || 0) + 1).padStart(6, "0")))
      .catch(() => setCotacaoNumero("000001"));

    alert(
      editingUid
        ? `Cotação ${payload.id} atualizada com sucesso.`
        : `Cotação ${payload.id} salva com sucesso.`
    );

    if (onSaved) onSaved(payload);
  }

  const subtotal = useMemo(() => {
    return rows.reduce((acc, row) => acc + getMinInfo(row, suppliers).minTotal, 0);
  }, [rows, suppliers]);

  if (!embedded && modoCotacao === "inicio") {
    return (
      <section className="contentPanel">
        <div className="moduleHeader">
          <h1 className="contentPageTitle">Mapa de Cotação</h1>
        </div>

        <div className="card startCard">
          <div className="startCardInner">
            <button className="btnPrimary largeButton" onClick={novaCotacao}>
              Nova Cotação
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className={embedded ? "printMapArea" : ""}>
      <section className={`moduleHeader no-print ${embedded ? "drawerHeader" : ""}`}>
        <div className="editableTitleWrap">
          <span className="editableTitleLabel">Mapa Cotação</span>
          <input
            className="editableCotacaoNumber"
            value={cotacaoNumero}
            onChange={(e) => setCotacaoNumero(e.target.value)}
          />
        </div>

        <div className="contentPageActions">
          {embedded && (
            <button className="btnSecondary" onClick={() => window.print()}>
              Imprimir / PDF
            </button>
          )}
          <button className="btnPrimary" onClick={salvarCotacao}>
            {editingUid ? "Salvar Alterações" : "Finalizar / Salvar"}
          </button>
        </div>
      </section>

      <div className="printDocHeader">
        <h1 className="printDocTitle">Mapa Comparativo de Cotação</h1>
        <div className="printDocMeta">
          <span>
            <strong>Nº Cotação:</strong> {cotacaoNumero}
          </span>
          <span>
            <strong>Data de impressão:</strong> {new Date().toLocaleDateString("pt-BR")}
          </span>
          <span>
            <strong>Subtotal:</strong> {money(subtotal)}
          </span>
        </div>
      </div>

      <section className={`card tableSection ${embedded ? "drawerTableSection" : ""}`}>
        <div className="tableWrapper">
          <table className="comparisonTable">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Qtde</th>
                <th>Unid.</th>

                {suppliers.map((supplier, index) => (
                  <th key={index} className="supplierTh">
                    <div className="supplierHeaderBox">
                      <input
                        className="supplierHeaderInput no-print"
                        value={supplier}
                        onChange={(e) => renameSupplier(index, e.target.value)}
                      />
                      <button
                        className="removeSupplierBtn no-print"
                        onClick={() => removeSupplier(index)}
                        title="Remover fornecedor"
                      >
                        ×
                      </button>
                      <span className="only-print">{supplier}</span>
                    </div>
                  </th>
                ))}

                <th className="addSupplierTh no-print">
                  <button
                    className="addSupplierInlineBtn"
                    onClick={addSupplier}
                    title="Adicionar fornecedor"
                  >
                    +
                  </button>
                </th>

                <th>Menor Unit.</th>
                <th>Menor Total</th>
                <th>Vencedor</th>
                <th className="no-print">Ações</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => {
                const { minUnit, minTotal, winner } = getMinInfo(row, suppliers);

                return (
                  <tr key={i}>
                    <td>
                      <input
                        className="cellInput productInput"
                        value={row.produto}
                        onChange={(e) => updateRow(i, "produto", e.target.value)}
                      />
                    </td>

                    <td>
                      <input
                        className="cellInput smallInput"
                        type="number"
                        value={row.qtd}
                        onChange={(e) => updateRow(i, "qtd", e.target.value)}
                      />
                    </td>

                    <td>
                      <input
                        className="cellInput smallInput"
                        value={row.unidade}
                        onChange={(e) => updateRow(i, "unidade", e.target.value)}
                      />
                    </td>

                    {suppliers.map((s, supplierIndex) => (
                      <td key={supplierIndex}>
                        <input
                          className={`cellInput priceInput ${
                            winner === s ? "winnerCell" : ""
                          }`}
                          type="number"
                          value={row.prices[s]}
                          onChange={(e) => updatePrice(i, s, e.target.value)}
                        />
                      </td>
                    ))}

                    <td className="no-print addSupplierSpacerCell"></td>

                    <td className="resultCell">{money(minUnit)}</td>
                    <td className="resultCell">{money(minTotal)}</td>
                    <td>
                      <span className="winnerBadge">{winner}</span>
                    </td>
                    <td className="no-print">
                      <button className="deleteBtn" onClick={() => deleteRow(i)}>
                        Excluir
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot>
              <tr>
                <td colSpan={3 + suppliers.length} className="subtotalLabel leftSubtotal">
                  <div className="subtotalTools">
                    <span>Subtotal da Cotação</span>

                    <div className="itemTools no-print">
                      <button
                        className="itemControlBtn"
                        onClick={addRow}
                        title="Adicionar item"
                      >
                        +
                      </button>

                      <button
                        className="itemControlBtn"
                        onClick={removeLastRow}
                        title="Remover último item"
                      >
                        −
                      </button>
                    </div>
                  </div>
                </td>

                <td className="no-print addSupplierSpacerCell"></td>
                <td className="subtotalValue">{money(subtotal)}</td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
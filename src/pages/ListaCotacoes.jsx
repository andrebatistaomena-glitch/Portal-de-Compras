import { useEffect, useMemo, useState } from "react";
import { money, getMinInfo } from "../utils/cotacao";
import MapaCotacao from "./MapaCotacao";
import { getCotacoes } from "../api";

function exportarCotacaoCSV(cotacao) {
  if (!cotacao?.rows || !cotacao?.suppliers) return;
  const suppliers = cotacao.suppliers;
  const sep = ";"; // CSV pt-BR (Excel)
  const enc = "utf-8";
  const header = [
    "Produto",
    "Qtde",
    "Unid.",
    ...suppliers,
    "Menor Unit.",
    "Menor Total",
    "Vencedor",
  ].join(sep);
  const lines = [header];
  let subtotal = 0;

  cotacao.rows.forEach((row) => {
    const { minUnit, minTotal, winner } = getMinInfo(row, suppliers);
    subtotal += minTotal;
    const num = (n) => Number(n).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    lines.push(
      [
        `"${String(row.produto || "").replace(/"/g, '""')}"`,
        row.qtd ?? "",
        row.unidade ?? "UN",
        ...suppliers.map((s) => num(row.prices?.[s] ?? 0)),
        num(minUnit),
        num(minTotal),
        `"${String(winner).replace(/"/g, '""')}"`,
      ].join(sep)
    );
  });

  const total = cotacao.subtotal ?? subtotal;
  const subtotalCells = [
    "Subtotal",
    "",
    "",
    ...suppliers.map(() => ""),
    "",
    money(total),
    "",
  ];
  lines.push("");
  lines.push(subtotalCells.join(sep));
  const csv = "\uFEFF" + lines.join("\r\n"); // BOM para Excel
  const blob = new Blob([csv], { type: "text/csv;charset=" + enc });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cotacao-${cotacao.id || "export"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ListaCotacoes({
  onNovaCotacao,
  refreshKey,
  onCotacaoUpdated,
  currentUser,
}) {
  const [filtroComprador, setFiltroComprador] = useState("Todos");
  const [filtroNumero, setFiltroNumero] = useState("");
  const [filtroFornecedor, setFiltroFornecedor] = useState("");
  const [cotacaoSelecionada, setCotacaoSelecionada] = useState(null);
  const [cotacoes, setCotacoes] = useState([]);

  useEffect(() => {
    getCotacoes()
      .then((data) => setCotacoes(Array.isArray(data) ? data : []))
      .catch(() => setCotacoes([]));
  }, [refreshKey]);

  function formatDate(dateString) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return (
      date.toLocaleDateString("pt-BR") +
      " " +
      date.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  }

  function getVencedoresResumo(cotacao) {
    if (!cotacao?.rows || !cotacao?.suppliers) return "-";

    const vencedores = new Set();

    cotacao.rows.forEach((row) => {
      let menor = Infinity;
      let vencedor = "-";

      cotacao.suppliers.forEach((supplier) => {
        const valor = Number(row.prices?.[supplier] ?? 0);
        if (valor > 0 && valor < menor) {
          menor = valor;
          vencedor = supplier;
        }
      });

      if (vencedor !== "-") vencedores.add(vencedor);
    });

    return vencedores.size ? Array.from(vencedores).join(", ") : "-";
  }

  function normalizeText(value) {
    return String(value || "").trim().toLowerCase();
  }

  const compradoresDisponiveis = useMemo(() => {
    const nomes = new Set();

    cotacoes.forEach((cotacao) => {
      if (cotacao.compradorNome) nomes.add(cotacao.compradorNome);
    });

    if (currentUser?.nome) nomes.add(currentUser.nome);

    return ["Todos", ...Array.from(nomes).sort((a, b) => a.localeCompare(b, "pt-BR"))];
  }, [cotacoes, currentUser]);

  const cotacoesFiltradas = useMemo(() => {
    return cotacoes
      .slice()
      .reverse()
      .filter((cotacao) => {
        const numeroOk = filtroNumero
          ? normalizeText(cotacao.id).includes(normalizeText(filtroNumero))
          : true;

        const fornecedorTexto = getVencedoresResumo(cotacao);
        const fornecedorOk = filtroFornecedor
          ? normalizeText(fornecedorTexto).includes(normalizeText(filtroFornecedor))
          : true;

        const compradorTexto = cotacao.compradorNome || "";
        const compradorOk =
          filtroComprador === "Todos"
            ? true
            : normalizeText(compradorTexto) === normalizeText(filtroComprador);

        return numeroOk && fornecedorOk && compradorOk;
      });
  }, [cotacoes, filtroNumero, filtroFornecedor, filtroComprador]);

  async function handleCotacaoUpdated() {
    try {
      const data = await getCotacoes();
      const list = Array.isArray(data) ? data : [];
      setCotacoes(list);
      if (cotacaoSelecionada) {
        const refreshed = list.find(
          (item) =>
            (item.uid || `${item.id}_${item.data}`) ===
            (cotacaoSelecionada.uid ||
              `${cotacaoSelecionada.id}_${cotacaoSelecionada.data}`)
        );
        if (refreshed) setCotacaoSelecionada(refreshed);
      }
      if (onCotacaoUpdated) onCotacaoUpdated();
    } catch {
      if (onCotacaoUpdated) onCotacaoUpdated();
    }
  }

  return (
    <section className="contentPanel">
      <div className="moduleHeader">
        <h1 className="contentPageTitle">Lista de Cotações</h1>

        <div className="contentPageActions">
          <button className="btnPrimary" onClick={onNovaCotacao}>
            Nova Cotação
          </button>
        </div>
      </div>

      <section className="card filtrosCard no-print">
        <div className="filtrosGrid filtrosGridThree">
          <div className="fieldBlock">
            <label>Comprador</label>
            <select
              className="filterInput"
              value={filtroComprador}
              onChange={(e) => setFiltroComprador(e.target.value)}
            >
              {compradoresDisponiveis.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="fieldBlock">
            <label>Nº Cotação</label>
            <input
              type="text"
              className="filterInput"
              value={filtroNumero}
              onChange={(e) => setFiltroNumero(e.target.value)}
              placeholder="Digite o número"
            />
          </div>

          <div className="fieldBlock">
            <label>Fornecedor vencedor</label>
            <input
              type="text"
              className="filterInput"
              value={filtroFornecedor}
              onChange={(e) => setFiltroFornecedor(e.target.value)}
              placeholder="Digite o fornecedor"
            />
          </div>
        </div>
      </section>

      <section className="card tableSection no-print">
        <div className="tableWrapper">
          <table className="comparisonTable">
            <thead>
              <tr>
                <th>Nº Cotação</th>
                <th>Comprador</th>
                <th>Data</th>
                <th>Qtd. Itens</th>
                <th>Fornecedores</th>
                <th>Vencedores</th>
                <th>Subtotal</th>
              </tr>
            </thead>

            <tbody>
              {cotacoesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="7" className="emptyCell">
                    Nenhuma cotação encontrada.
                  </td>
                </tr>
              ) : (
                cotacoesFiltradas.map((cotacao) => (
                  <tr
                    key={(cotacao.uid || cotacao.id) + cotacao.data}
                    className="clickableRow"
                    onClick={() => setCotacaoSelecionada(cotacao)}
                  >
                    <td>{cotacao.id}</td>
                    <td>{cotacao.compradorNome || "-"}</td>
                    <td>{formatDate(cotacao.data)}</td>
                    <td>{cotacao.rows?.length || 0}</td>
                    <td>{cotacao.suppliers?.join(", ") || "-"}</td>
                    <td>{getVencedoresResumo(cotacao)}</td>
                    <td className="resultCell">{money(cotacao.subtotal || 0)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {cotacaoSelecionada && (
        <div className="cotacaoModalOverlay no-print">
          <div className="cotacaoModal">
            <div className="cotacaoModalHeader">
              <div>
                <h2 className="drawerTitle">Cotação {cotacaoSelecionada.id}</h2>
                <p className="drawerSubtitle">
                  Edite, salve, exporte ou imprima o mapa comparativo.
                </p>
              </div>

              <div className="cotacaoModalHeaderActions">
                <button
                  type="button"
                  className="btnSecondary"
                  onClick={() => exportarCotacaoCSV(cotacaoSelecionada)}
                  title="Exportar cotação em CSV"
                >
                  Exportar
                </button>
                <button
                  className="drawerCloseBtn"
                  onClick={() => setCotacaoSelecionada(null)}
                >
                  ×
                </button>
              </div>
            </div>

            <div className="cotacaoModalBody">
              <MapaCotacao
                openedCotacao={cotacaoSelecionada}
                onSaved={handleCotacaoUpdated}
                embedded
                currentUser={currentUser}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
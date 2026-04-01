import { useMemo, useState } from "react";
import { SupplierDrawer } from "@/components/suppliers/SupplierDrawer";
import { PerformanceLetter, SupplierStatusBadge } from "@/components/suppliers/SupplierBadges";
import { useEntityCollection } from "@/hooks/useEntityCollection";
import { labelSupplierStatus } from "@/labels/supplierLabels";
import type { Supplier, SupplierStatus } from "@/types/supplier";
import "@/styles/suppliers.css";

const ALL_STATUS: SupplierStatus[] = ["ativo", "em_analise", "inativo", "bloqueado"];

export function SuppliersPage() {
  const { items, loading, error, refresh } = useEntityCollection<Supplier>("suppliers");
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [status, setStatus] = useState<SupplierStatus | "">("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<Supplier | null>(null);

  const categorias = useMemo(
    () => Array.from(new Set(items.map((s) => s.categoria).filter(Boolean))).sort(),
    [items],
  );

  const filtered = useMemo(() => {
    return items.filter((s) => {
      if (status && s.status !== status) return false;
      if (categoria && s.categoria !== categoria) return false;
      if (busca.trim()) {
        const q = busca.trim().toLowerCase();
        const hay = `${s.razaoSocial} ${s.nomeFantasia} ${s.cnpj} ${s.categoria} ${s.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [busca, categoria, status, items]);

  const kpis = useMemo(() => {
    const n = items.length;
    const ativos = items.filter((s) => s.status === "ativo").length;
    const analise = items.filter((s) => s.status === "em_analise").length;
    const avgScore = n ? items.reduce((acc, s) => acc + s.avaliacao, 0) / n : 0;
    const avgDelay = n ? items.reduce((acc, s) => acc + s.taxaAtrasoPct, 0) / n : 0;
    return { ativos, analise, avgScore, avgDelay };
  }, [items]);

  function openDrawer(s: Supplier) {
    setSelected(s);
    setDrawerOpen(true);
  }

  return (
    <div className="cp-supPage">
      <header className="cp-supHeader">
        <div className="cp-supHeaderText">
          <h1 className="cp-supTitle">Fornecedores</h1>
          <p className="cp-supDesc">
            Cadastro corporativo, performance e indicadores operacionais. Lista servida por{" "}
            <code>GET /api/entities/suppliers</code>.
          </p>
          {error ? (
            <p className="cp-formError" role="alert">
              {error}{" "}
              <button type="button" className="cp-linkButton" onClick={() => void refresh()}>
                Tentar novamente
              </button>
            </p>
          ) : null}
        </div>
        <button
          type="button"
          className="cp-supNewBtn"
          disabled
          title="Formulário de criação em evolução — use a API ou importação"
        >
          + Novo fornecedor
        </button>
      </header>

      <div className="cp-supKpiRow">
        <article className="cp-supKpi">
          <span className="cp-supKpiLabel">Ativos</span>
          <span className="cp-supKpiVal">{loading ? "…" : kpis.ativos}</span>
        </article>
        <article className="cp-supKpi">
          <span className="cp-supKpiLabel">Em análise</span>
          <span className="cp-supKpiVal">{loading ? "…" : kpis.analise}</span>
        </article>
        <article className="cp-supKpi">
          <span className="cp-supKpiLabel">Nota média</span>
          <span className="cp-supKpiVal">{loading ? "…" : kpis.avgScore.toFixed(1)}</span>
        </article>
        <article className="cp-supKpi">
          <span className="cp-supKpiLabel">Atraso médio %</span>
          <span className="cp-supKpiVal">{loading ? "…" : `${kpis.avgDelay.toFixed(0)}%`}</span>
        </article>
      </div>

      <div className="cp-supFilters">
        <div className="cp-supFiltersGrid">
          <label className="cp-supField">
            <span>Busca</span>
            <input
              type="search"
              className="cp-supInput"
              placeholder="Razão social, fantasia, CNPJ, e-mail..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>
          <label className="cp-supField">
            <span>Categoria</span>
            <select
              className="cp-supInput"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="cp-supField">
            <span>Status</span>
            <select
              className="cp-supInput"
              value={status}
              onChange={(e) => setStatus(e.target.value as SupplierStatus | "")}
            >
              <option value="">Todos</option>
              {ALL_STATUS.map((s) => (
                <option key={s} value={s}>
                  {labelSupplierStatus(s)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="cp-supTableCard">
        <div className="cp-supTableToolbar">
          <span className="cp-supCount">
            {loading ? "A carregar…" : `${filtered.length} fornecedor(es)`}
          </span>
        </div>
        <div className="cp-supTableWrap">
          <table className="cp-supTable">
            <thead>
              <tr>
                <th>Fornecedor</th>
                <th>CNPJ</th>
                <th>Categoria</th>
                <th>Status</th>
                <th>Prazo médio</th>
                <th>Atraso %</th>
                <th>Atend. %</th>
                <th>Perf.</th>
                <th>Nota</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  className="cp-supRow"
                  onClick={() => openDrawer(s)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openDrawer(s);
                    }
                  }}
                >
                  <td>
                    <span className="cp-supName">{s.nomeFantasia}</span>
                    <span className="cp-supRazao">{s.razaoSocial}</span>
                  </td>
                  <td className="cp-supMono">{s.cnpj}</td>
                  <td>{s.categoria}</td>
                  <td>
                    <SupplierStatusBadge status={s.status} />
                  </td>
                  <td>{s.prazoMedioEntregaDias} d</td>
                  <td>{s.taxaAtrasoPct}%</td>
                  <td>{s.taxaAtendimentoPct}%</td>
                  <td>
                    <PerformanceLetter tier={s.performance} />
                  </td>
                  <td>{s.avaliacao.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 ? (
          <p className="cp-supEmpty">Nenhum fornecedor com os filtros atuais.</p>
        ) : null}
      </div>

      <SupplierDrawer open={drawerOpen} supplier={selected} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}

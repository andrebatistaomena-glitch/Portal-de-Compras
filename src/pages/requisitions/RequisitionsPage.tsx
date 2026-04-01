import { useMemo, useState } from "react";
import { RequisitionDrawer } from "@/components/requisitions/RequisitionDrawer";
import {
  RequisitionFilters,
  type RequisitionFilterState,
} from "@/components/requisitions/RequisitionFilters";
import { NewRequisitionModal } from "@/components/requisitions/NewRequisitionModal";
import {
  RequisitionStatusBadge,
  UrgencyBadge,
} from "@/components/requisitions/RequisitionStatusBadge";
import { useEntityCollection } from "@/hooks/useEntityCollection";
import type { RequisitionDetail } from "@/types/requisition";
import "@/styles/requisitions.css";

const PAGE_SIZE = 7;

const defaultFilters: RequisitionFilterState = {
  busca: "",
  status: "",
  categoria: "",
  comprador: "",
};

export function RequisitionsPage() {
  const { items, loading, error, refresh } = useEntityCollection<RequisitionDetail>("requisitions");
  const [filters, setFilters] = useState<RequisitionFilterState>(defaultFilters);
  const [page, setPage] = useState(0);
  const [drawerItem, setDrawerItem] = useState<RequisitionDetail | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const categorias = useMemo(
    () => Array.from(new Set(items.map((r) => r.categoria).filter(Boolean))).sort(),
    [items],
  );
  const compradores = useMemo(
    () => Array.from(new Set(items.map((r) => r.compradorNome).filter(Boolean))).sort(),
    [items],
  );

  const filtered = useMemo(() => {
    return items.filter((r) => {
      if (filters.status && r.status !== filters.status) return false;
      if (filters.categoria && r.categoria !== filters.categoria) return false;
      if (filters.comprador && r.compradorNome !== filters.comprador) return false;
      if (filters.busca.trim()) {
        const q = filters.busca.trim().toLowerCase();
        const hay = `${r.numero} ${r.descricaoItem} ${r.solicitante} ${r.centroCusto} ${r.categoria}`
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [filters, items]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const slice = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  function openDrawer(r: RequisitionDetail) {
    setDrawerItem(r);
    setDrawerOpen(true);
  }

  function handleFilterChange(next: RequisitionFilterState) {
    setFilters(next);
    setPage(0);
  }

  return (
    <div className="cp-reqPage">
      <header className="cp-reqHeader">
        <div>
          <h1 className="cp-reqTitle">Requisições de compra</h1>
          <p className="cp-reqDesc">
            Gestão de solicitações com status, urgência e responsáveis. Os dados vêm da coleção{" "}
            <code>requisitions</code> no servidor (SQLite).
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
        <div className="cp-reqHeaderActions">
          <button
            type="button"
            className="cp-reqToolbarBtn cp-reqToolbarBtn--ghost"
            onClick={() => setFilters(defaultFilters)}
          >
            Limpar filtros
          </button>
          <button
            type="button"
            className="cp-reqToolbarBtn cp-reqToolbarBtn--accent"
            onClick={() => setModalOpen(true)}
          >
            Nova requisição
          </button>
        </div>
      </header>

      <RequisitionFilters
        value={filters}
        onChange={handleFilterChange}
        categorias={categorias}
        compradores={compradores}
      />

      <div className="cp-reqTableCard">
        <div className="cp-reqTableToolbar">
          <span className="cp-reqCount">
            {loading
              ? "A carregar…"
              : `${filtered.length} requisição(ões) · página ${safePage + 1}/${pageCount}`}
          </span>
        </div>
        <div className="cp-reqTableWrap">
          <table className="cp-reqTable">
            <thead>
              <tr>
                <th>Número</th>
                <th>Solicitante</th>
                <th>C. custo</th>
                <th>Categoria</th>
                <th>Descrição</th>
                <th>Qtd</th>
                <th>Urgência</th>
                <th>Data</th>
                <th>Status</th>
                <th>Comprador</th>
              </tr>
            </thead>
            <tbody>
              {slice.map((r) => (
                <tr
                  key={r.id}
                  className="cp-reqRow"
                  onClick={() => openDrawer(r)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openDrawer(r);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <td>
                    <span className="cp-reqNum">{r.numero}</span>
                  </td>
                  <td>{r.solicitante}</td>
                  <td>
                    <span className="cp-mono cp-reqMono">{r.centroCusto}</span>
                  </td>
                  <td>{r.categoria}</td>
                  <td className="cp-reqDescCell">{r.descricaoItem}</td>
                  <td>
                    {r.quantidade} {r.unidade}
                  </td>
                  <td>
                    <UrgencyBadge level={r.urgencia} />
                  </td>
                  <td>{new Date(r.dataSolicitacao).toLocaleDateString("pt-BR")}</td>
                  <td>
                    <RequisitionStatusBadge status={r.status} />
                  </td>
                  <td>{r.compradorNome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 ? (
          <p className="cp-reqEmpty">Nenhuma requisição com os filtros atuais.</p>
        ) : null}
        <footer className="cp-reqPager">
          <button
            type="button"
            className="cp-btn cp-btn--ghost cp-btn--sm"
            disabled={safePage <= 0 || loading}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Anterior
          </button>
          <button
            type="button"
            className="cp-btn cp-btn--ghost cp-btn--sm"
            disabled={safePage >= pageCount - 1 || loading}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
          >
            Próxima
          </button>
        </footer>
      </div>

      <RequisitionDrawer
        open={drawerOpen}
        item={drawerItem}
        onClose={() => setDrawerOpen(false)}
      />
      <NewRequisitionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}

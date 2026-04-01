import { useMemo, useState } from "react";
import { CobrarFornecedorModal } from "@/components/orders/CobrarFornecedorModal";
import { DeliveryStatusBadge } from "@/components/orders/DeliveryStatusBadge";
import { useEntityCollection } from "@/hooks/useEntityCollection";
import { labelDeliveryStatus } from "@/labels/orderLabels";
import type { DeliveryStatus, PurchaseOrderFollowUp } from "@/types/orderFollowUp";
import { daysFromToday } from "@/utils/derivedDates";
import "@/styles/orders.css";

const ALL_STATUS: DeliveryStatus[] = [
  "no_prazo",
  "proximo_vencimento",
  "atrasado",
  "entregue_parcial",
  "entregue",
];

function normalizeOrder(o: PurchaseOrderFollowUp): PurchaseOrderFollowUp {
  if (typeof o.diasRestantesOuAtraso === "number" && !Number.isNaN(o.diasRestantesOuAtraso)) {
    return o;
  }
  const d = daysFromToday(o.prazoPrometido);
  return { ...o, diasRestantesOuAtraso: d };
}

export function OrdersPage() {
  const { items, loading, error, refresh } = useEntityCollection<PurchaseOrderFollowUp>("orders");
  const orders = useMemo(() => items.map(normalizeOrder), [items]);

  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<DeliveryStatus | "">("");
  const [cobrarOrder, setCobrarOrder] = useState<PurchaseOrderFollowUp | null>(null);
  const [cobrarOpen, setCobrarOpen] = useState(false);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFiltro && o.statusEntrega !== statusFiltro) return false;
      if (busca.trim()) {
        const q = busca.trim().toLowerCase();
        const hay = `${o.numero} ${o.requisicaoNumero} ${o.fornecedorNome} ${o.responsavel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [busca, statusFiltro, orders]);

  const kpis = useMemo(() => {
    const atrasados = orders.filter((o) => o.statusEntrega === "atrasado").length;
    const prox = orders.filter((o) => o.statusEntrega === "proximo_vencimento").length;
    const andamento = orders.filter((o) => o.statusEntrega !== "entregue").length;
    const ok = orders.filter((o) => o.statusEntrega === "entregue").length;
    return { atrasados, prox, andamento, ok };
  }, [orders]);

  function abrirCobranca(o: PurchaseOrderFollowUp) {
    setCobrarOrder(o);
    setCobrarOpen(true);
  }

  return (
    <div className="cp-ordPage">
      <header className="cp-ordHeader">
        <div>
          <h1 className="cp-ordTitle">Pedidos e follow-up</h1>
          <p className="cp-ordDesc">
            Acompanhamento de prazos e entregas. Use <strong>Cobrar fornecedor</strong> para simular
            e-mail (integração futura). Dados da coleção <code>orders</code>.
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
      </header>

      <div className="cp-ordKpiRow">
        <article className="cp-ordKpi cp-ordKpi--alert">
          <span className="cp-ordKpiLabel">Atrasados</span>
          <span className="cp-ordKpiVal">{loading ? "…" : kpis.atrasados}</span>
        </article>
        <article className="cp-ordKpi cp-ordKpi--warn">
          <span className="cp-ordKpiLabel">Próx. vencimento</span>
          <span className="cp-ordKpiVal">{loading ? "…" : kpis.prox}</span>
        </article>
        <article className="cp-ordKpi">
          <span className="cp-ordKpiLabel">Em andamento</span>
          <span className="cp-ordKpiVal">{loading ? "…" : kpis.andamento}</span>
        </article>
        <article className="cp-ordKpi">
          <span className="cp-ordKpiLabel">Entregues</span>
          <span className="cp-ordKpiVal">{loading ? "…" : kpis.ok}</span>
        </article>
      </div>

      <div className="cp-ordFilters">
        <div className="cp-ordFiltersGrid">
          <label className="cp-ordField">
            <span>Busca</span>
            <input
              type="search"
              className="cp-ordInput"
              placeholder="Pedido, requisição, fornecedor..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>
          <label className="cp-ordField">
            <span>Status da entrega</span>
            <select
              className="cp-ordInput"
              value={statusFiltro}
              onChange={(e) => setStatusFiltro(e.target.value as DeliveryStatus | "")}
            >
              <option value="">Todos</option>
              {ALL_STATUS.map((s) => (
                <option key={s} value={s}>
                  {labelDeliveryStatus(s)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="cp-ordTableCard">
        <div className="cp-ordTableToolbar">
          <span className="cp-ordCount">
            {loading ? "A carregar…" : `${filtered.length} pedido(s)`}
          </span>
        </div>
        <div className="cp-ordTableWrap">
          <table className="cp-ordTable">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Requisição</th>
                <th>Fornecedor</th>
                <th>Data pedido</th>
                <th>Prazo</th>
                <th>Status</th>
                <th>Dias</th>
                <th>Responsável</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr
                  key={o.id}
                  className={`cp-ordRow ${o.statusEntrega === "atrasado" ? "cp-ordRow--late" : ""}`}
                >
                  <td>
                    <span className="cp-ordNum">{o.numero}</span>
                  </td>
                  <td>{o.requisicaoNumero}</td>
                  <td>{o.fornecedorNome}</td>
                  <td>{new Date(o.dataPedido).toLocaleDateString("pt-BR")}</td>
                  <td>{new Date(o.prazoPrometido).toLocaleDateString("pt-BR")}</td>
                  <td>
                    <DeliveryStatusBadge status={o.statusEntrega} />
                  </td>
                  <td>
                    {o.statusEntrega === "entregue" ? (
                      "—"
                    ) : o.diasRestantesOuAtraso < 0 ? (
                      <span className="cp-ordLate">{o.diasRestantesOuAtraso} d</span>
                    ) : (
                      <span className="cp-ordOk">{o.diasRestantesOuAtraso} d</span>
                    )}
                  </td>
                  <td>{o.responsavel}</td>
                  <td>
                    {o.statusEntrega === "atrasado" ? (
                      <button
                        type="button"
                        className="cp-ordCobrarBtn"
                        onClick={() => abrirCobranca(o)}
                      >
                        Cobrar fornecedor
                      </button>
                    ) : (
                      <span className="cp-ordDash">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 ? <p className="cp-ordEmpty">Nenhum pedido no filtro.</p> : null}
      </div>

      <CobrarFornecedorModal
        open={cobrarOpen}
        order={cobrarOrder}
        onClose={() => {
          setCobrarOpen(false);
          setCobrarOrder(null);
        }}
      />
    </div>
  );
}

import { useMemo, useState } from "react";
import { ContractDrawer } from "@/components/contracts/ContractDrawer";
import { ContractStatusBadge } from "@/components/contracts/ContractBadges";
import { useEntityCollection } from "@/hooks/useEntityCollection";
import { ALERTA_RENOVACAO_DIAS, labelContractStatus } from "@/labels/contractLabels";
import type { Contract, ContractStatus, RenewalDecision } from "@/types/contract";
import { daysFromToday } from "@/utils/derivedDates";
import { formatBRL } from "@/utils/format";
import "@/styles/contracts.css";

const ALL_STATUS: ContractStatus[] = [
  "ativo",
  "proximo_vencimento",
  "vencendo",
  "vencido",
  "renovado",
  "encerrado",
];

function normalizeContract(raw: Contract): Contract {
  const dias =
    typeof raw.diasAteFim === "number" && !Number.isNaN(raw.diasAteFim)
      ? raw.diasAteFim
      : daysFromToday(raw.dataFim);
  const valor =
    typeof raw.valor === "number" ? raw.valor : typeof raw.valorTotal === "number" ? raw.valorTotal : 0;
  return { ...raw, diasAteFim: dias, valor };
}

export function ContractsPage() {
  const { items, loading, error, refresh, upsert } = useEntityCollection<Contract>("contracts");
  const contracts = useMemo(() => items.map(normalizeContract), [items]);

  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<ContractStatus | "">("");
  const [sóAlerta, setSóAlerta] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<Contract | null>(null);
  const [decisoesOverrides, setDecisoesOverrides] = useState<
    Record<string, RenewalDecision>
  >({});

  const decisoes = useMemo(() => {
    const next = { ...decisoesOverrides };
    for (const c of contracts) {
      if (next[c.id] === undefined) next[c.id] = c.decisaoRenovacao;
    }
    return next;
  }, [contracts, decisoesOverrides]);

  const filtered = useMemo(() => {
    return contracts.filter((c) => {
      if (statusFiltro && c.status !== statusFiltro) return false;
      if (sóAlerta) {
        const na =
          c.diasAteFim >= 0 &&
          c.diasAteFim <= ALERTA_RENOVACAO_DIAS &&
          c.status !== "vencido";
        if (!na) return false;
      }
      if (busca.trim()) {
        const q = busca.trim().toLowerCase();
        const hay = `${c.numero} ${c.fornecedorNome} ${c.objeto} ${c.responsavel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [busca, statusFiltro, sóAlerta, contracts]);

  const kpis = useMemo(() => {
    const ativos = contracts.filter(
      (c) => !["vencido", "encerrado", "renovado"].includes(c.status),
    ).length;
    const alerta = contracts.filter(
      (c) =>
        c.diasAteFim >= 0 &&
        c.diasAteFim <= ALERTA_RENOVACAO_DIAS &&
        c.status !== "vencido",
    ).length;
    const venc = contracts.filter((c) => c.status === "vencido").length;
    const valor = contracts
      .filter((c) => c.status !== "vencido" && c.status !== "encerrado")
      .reduce((a, c) => a + c.valor, 0);
    return { ativos, alerta, venc, valor };
  }, [contracts]);

  function openDrawer(c: Contract) {
    setSelected(c);
    setDrawerOpen(true);
  }

  function decisaoPara(id: string): RenewalDecision {
    return decisoes[id] ?? "pendente";
  }

  function handleDecisao(d: RenewalDecision) {
    if (!selected) return;
    setDecisoesOverrides((prev) => ({ ...prev, [selected.id]: d }));
    const updated = { ...selected, decisaoRenovacao: d };
    void upsert(updated);
  }

  return (
    <div className="cp-ctPage">
      <header className="cp-ctHeader">
        <div>
          <h1 className="cp-ctTitle">Contratos</h1>
          <p className="cp-ctDesc">
            Vigência, valores e destaque para contratos dentro de{" "}
            <strong>{ALERTA_RENOVACAO_DIAS} dias</strong> do vencimento. Dados da coleção{" "}
            <code>contracts</code> no servidor.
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

      <div className="cp-ctKpiRow">
        <article className="cp-ctKpi">
          <span className="cp-ctKpiLabel">Contratos ativos / em revisão</span>
          <span className="cp-ctKpiVal">{loading ? "…" : kpis.ativos}</span>
        </article>
        <article className="cp-ctKpi cp-ctKpi--warn">
          <span className="cp-ctKpiLabel">Na janela {ALERTA_RENOVACAO_DIAS}d</span>
          <span className="cp-ctKpiVal">{loading ? "…" : kpis.alerta}</span>
        </article>
        <article className="cp-ctKpi cp-ctKpi--bad">
          <span className="cp-ctKpiLabel">Vencidos</span>
          <span className="cp-ctKpiVal">{loading ? "…" : kpis.venc}</span>
        </article>
        <article className="cp-ctKpi">
          <span className="cp-ctKpiLabel">Valor (ativos + vigentes)</span>
          <span className="cp-ctKpiVal">{loading ? "…" : formatBRL(kpis.valor)}</span>
        </article>
      </div>

      <div className="cp-ctFilters">
        <div className="cp-ctFiltersGrid">
          <label className="cp-ctField">
            <span>Busca</span>
            <input
              type="search"
              className="cp-ctInput"
              placeholder="Número, fornecedor, objeto..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>
          <label className="cp-ctField">
            <span>Status</span>
            <select
              className="cp-ctInput"
              value={statusFiltro}
              onChange={(e) => setStatusFiltro(e.target.value as ContractStatus | "")}
            >
              <option value="">Todos</option>
              {ALL_STATUS.map((s) => (
                <option key={s} value={s}>
                  {labelContractStatus(s)}
                </option>
              ))}
            </select>
          </label>
          <label className="cp-ctCheck">
            <input
              type="checkbox"
              checked={sóAlerta}
              onChange={(e) => setSóAlerta(e.target.checked)}
            />
            Somente contratos na janela de alerta ({ALERTA_RENOVACAO_DIAS} dias)
          </label>
        </div>
      </div>

      <div className="cp-ctTableCard">
        <div className="cp-ctTableToolbar">
          <span className="cp-ctCount">
            {loading ? "A carregar…" : `${filtered.length} contrato(s)`}
          </span>
        </div>
        <div className="cp-ctTableWrap">
          <table className="cp-ctTable">
            <thead>
              <tr>
                <th>Número</th>
                <th>Fornecedor</th>
                <th>Término</th>
                <th>Dias</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Responsável</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const alerta =
                  c.diasAteFim >= 0 &&
                  c.diasAteFim <= ALERTA_RENOVACAO_DIAS &&
                  c.status !== "vencido";
                return (
                  <tr
                    key={c.id}
                    className={`cp-ctRow ${alerta ? "cp-ctRow--alert" : ""} ${c.status === "vencido" ? "cp-ctRow--late" : ""}`}
                    onClick={() => openDrawer(c)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openDrawer(c);
                      }
                    }}
                  >
                    <td>
                      <span className="cp-ctNum">{c.numero}</span>
                      {alerta ? <span className="cp-ctPillAlert">Alerta</span> : null}
                    </td>
                    <td>{c.fornecedorNome}</td>
                    <td>{new Date(c.dataFim).toLocaleDateString("pt-BR")}</td>
                    <td>
                      {c.diasAteFim < 0 ? (
                        <span className="cp-ctLate">{c.diasAteFim} d</span>
                      ) : (
                        <span>{c.diasAteFim} d</span>
                      )}
                    </td>
                    <td>{formatBRL(c.valor)}</td>
                    <td>
                      <ContractStatusBadge status={c.status} />
                    </td>
                    <td>{c.responsavel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 ? <p className="cp-ctEmpty">Nenhum contrato no filtro.</p> : null}
      </div>

      <ContractDrawer
        open={drawerOpen}
        contract={selected}
        decisaoAtual={selected ? decisaoPara(selected.id) : "pendente"}
        onDecisao={handleDecisao}
        onClose={() => {
          setDrawerOpen(false);
          setSelected(null);
        }}
      />
    </div>
  );
}

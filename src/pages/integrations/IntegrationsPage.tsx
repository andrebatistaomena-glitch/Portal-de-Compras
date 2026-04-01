import { useMemo, useState } from "react";
import { useEntityCollection } from "@/hooks/useEntityCollection";
import { CATEGORY_LABEL, STATUS_LABEL } from "@/labels/integrationsLabels";
import type {
  IntegrationCategory,
  IntegrationConnector,
  IntegrationStatus,
} from "@/types/integration";
import "@/styles/integrations.css";

const CATEGORIES: IntegrationCategory[] = ["suite", "erp", "comms", "data", "identity"];

const STATUSES: IntegrationStatus[] = ["connected", "degraded", "disconnected", "planned"];

function statusClass(s: IntegrationStatus): string {
  if (s === "connected") return "cp-integCard--ok";
  if (s === "degraded") return "cp-integCard--warn";
  if (s === "disconnected") return "cp-integCard--bad";
  return "cp-integCard--planned";
}

export function IntegrationsPage() {
  const { items, loading, error, refresh } = useEntityCollection<IntegrationConnector>("integrations");
  const [cat, setCat] = useState<IntegrationCategory | "">("");
  const [st, setSt] = useState<IntegrationStatus | "">("");
  const [testId, setTestId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return items.filter((c) => {
      if (cat && c.categoria !== cat) return false;
      if (st && c.status !== st) return false;
      return true;
    });
  }, [cat, st, items]);

  const kpis = useMemo(() => {
    return {
      total: items.length,
      ok: items.filter((x) => x.status === "connected").length,
      degraded: items.filter((x) => x.status === "degraded").length,
      planned: items.filter((x) => x.status === "planned").length,
    };
  }, [items]);

  function simularTeste(id: string) {
    setTestId(id);
    setToast(null);
    window.setTimeout(() => {
      setTestId(null);
      setToast(
        "Teste registado apenas no portal — não há verificação de conectividade externa configurada.",
      );
      window.setTimeout(() => setToast(null), 4000);
    }, 900);
  }

  return (
    <div className="cp-integPage">
      <header className="cp-integHeader">
        <div>
          <h1 className="cp-integTitle">Integrações e arquitetura</h1>
          <p className="cp-integDesc">
            Conectores guardados em <code>integrations</code>. Orquestração real (REST, filas,
            webhooks) fica na camada de integração corporativa.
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

      {toast ? (
        <div className="cp-integToast" role="status">
          {toast}
        </div>
      ) : null}

      <div className="cp-integKpis">
        <div className="cp-integKpi">
          <span className="cp-integKpiVal">{loading ? "…" : kpis.total}</span>
          <span className="cp-integKpiLbl">Conectores</span>
        </div>
        <div className="cp-integKpi cp-integKpi--ok">
          <span className="cp-integKpiVal">{loading ? "…" : kpis.ok}</span>
          <span className="cp-integKpiLbl">Conectados</span>
        </div>
        <div className="cp-integKpi cp-integKpi--warn">
          <span className="cp-integKpiVal">{loading ? "…" : kpis.degraded}</span>
          <span className="cp-integKpiLbl">Degradados</span>
        </div>
        <div className="cp-integKpi cp-integKpi--muted">
          <span className="cp-integKpiVal">{loading ? "…" : kpis.planned}</span>
          <span className="cp-integKpiLbl">Planejados</span>
        </div>
      </div>

      <div className="cp-integFilters">
        <label className="cp-integField">
          <span>Categoria</span>
          <select
            className="cp-integInput"
            value={cat}
            onChange={(e) => setCat(e.target.value as IntegrationCategory | "")}
          >
            <option value="">Todas</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="cp-integField">
          <span>Status</span>
          <select
            className="cp-integInput"
            value={st}
            onChange={(e) => setSt(e.target.value as IntegrationStatus | "")}
          >
            <option value="">Todos</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="cp-integGrid">
        {filtered.map((c) => (
          <IntegrationCard
            key={c.id}
            connector={c}
            testing={testId === c.id}
            onTest={() => simularTeste(c.id)}
            statusClassName={statusClass(c.status)}
          />
        ))}
      </div>

      {!loading && filtered.length === 0 ? (
        <p className="cp-integEmpty">Nenhum conector com os filtros atuais.</p>
      ) : null}

      <section className="cp-integArch">
        <h2 className="cp-integArchTitle">Arquitetura alvo (referência)</h2>
        <ol className="cp-integArchList">
          <li>
            <strong>Portal Certa</strong> — React/TS, autenticação corporativa (SSO).
          </li>
          <li>
            <strong>API de integração</strong> — orquestração, idempotência, dead-letter e auditoria.
          </li>
          <li>
            <strong>NetSuite / ERP</strong> — entidades de compras sincronizadas por evento ou batch.
          </li>
          <li>
            <strong>Observabilidade</strong> — métricas, tracing e alertas em canal operacional.
          </li>
        </ol>
      </section>
    </div>
  );
}

function IntegrationCard({
  connector: c,
  testing,
  onTest,
  statusClassName,
}: {
  connector: IntegrationConnector;
  testing: boolean;
  onTest: () => void;
  statusClassName: string;
}) {
  return (
    <article className={`cp-integCard ${statusClassName}`}>
      <div className="cp-integCardTop">
        <span className="cp-integCat">{CATEGORY_LABEL[c.categoria]}</span>
        <span className="cp-integStatus">{STATUS_LABEL[c.status]}</span>
      </div>
      <h2 className="cp-integCardTitle">{c.nome}</h2>
      <p className="cp-integCardDesc">{c.descricao}</p>
      <dl className="cp-integMeta">
        <div>
          <dt>Ambiente</dt>
          <dd>{c.ambiente}</dd>
        </div>
        {c.versaoApi ? (
          <div>
            <dt>Versão API</dt>
            <dd>{c.versaoApi}</dd>
          </div>
        ) : null}
        {c.ultimaSincronizacaoIso ? (
          <div>
            <dt>Última sync</dt>
            <dd>{new Date(c.ultimaSincronizacaoIso).toLocaleString("pt-BR")}</dd>
          </div>
        ) : null}
        {c.proximaJanela ? (
          <div>
            <dt>Janela / próximo</dt>
            <dd>{c.proximaJanela}</dd>
          </div>
        ) : null}
        {c.endpointHint ? (
          <div className="cp-integMetaFull">
            <dt>Endpoint</dt>
            <dd className="cp-integHint">{c.endpointHint}</dd>
          </div>
        ) : null}
      </dl>
      <div className="cp-integCardActions">
        <button
          type="button"
          className="cp-btn cp-btn--primary"
          disabled={testing || c.status === "planned"}
          onClick={onTest}
        >
          {testing ? "Testando…" : "Testar conexão"}
        </button>
        <button type="button" className="cp-btn cp-btn--ghost" disabled>
          Ver logs (API)
        </button>
      </div>
    </article>
  );
}

import { useCallback, useEffect, useState } from "react";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { DashboardKpis } from "@/components/dashboard/DashboardKpis";
import { DashboardWidgets } from "@/components/dashboard/DashboardWidgets";
import { fetchDashboard, type DashboardPayload } from "@/services/api/dashboardApi";

const emptyPayload: DashboardPayload = {
  kpis: [],
  requisitionsByStatus: [],
  purchasesByMonth: [],
  alerts: [],
  activityTimeline: [],
  suppliersTopDelays: [],
  contractsExpiringSoon: [],
};

export function DashboardPage() {
  const [data, setData] = useState<DashboardPayload>(emptyPayload);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await fetchDashboard();
      setData(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível carregar o dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="cp-dashboard">
      <header className="cp-moduleHeader cp-dashboardHeader">
        <div>
          <div className="cp-dashboardHeaderRow">
            <h2 className="cp-moduleTitle">Dashboard executivo</h2>
            <span className="cp-livePill" title="Dados agregados no servidor (SQLite)">
              <span className="cp-liveDot" aria-hidden />
              Dados do servidor
            </span>
          </div>
          <p className="cp-moduleDesc">
            Visão operacional e financeira consolidada a partir das requisições, pedidos,
            fornecedores, contratos e cotações guardados na base de dados.
          </p>
          {error && (
            <p className="cp-formError" role="alert" style={{ marginTop: "0.5rem" }}>
              {error}{" "}
              <button type="button" className="cp-linkButton" onClick={() => void load()}>
                Tentar novamente
              </button>
            </p>
          )}
        </div>
      </header>

      {loading ? (
        <p className="cp-moduleDesc">A carregar indicadores…</p>
      ) : (
        <>
          <DashboardKpis items={data.kpis} />
          <DashboardCharts
            requisitionsByStatus={data.requisitionsByStatus}
            purchasesByMonth={data.purchasesByMonth}
          />
          <DashboardWidgets
            alerts={data.alerts}
            activityTimeline={data.activityTimeline}
            suppliersTopDelays={data.suppliersTopDelays}
            contractsExpiringSoon={data.contractsExpiringSoon}
          />
        </>
      )}
    </div>
  );
}

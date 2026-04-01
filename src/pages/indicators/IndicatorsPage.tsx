import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PERIOD_LABEL } from "@/labels/indicatorsLabels";
import { fetchIndicators } from "@/services/api/indicatorsApi";
import type { IndicatorSnapshot, ReportPeriod } from "@/types/indicators";
import { formatBRL } from "@/utils/format";
import "@/styles/indicators.css";

const PERIODS: ReportPeriod[] = ["hoje", "semana", "mes", "trimestre", "ano"];

const BAR_COL = "#143a6b";

const EMPTY_SNAPSHOT: IndicatorSnapshot = {
  totalComprado: 0,
  economiaCotacoes: 0,
  tempoMedioReqDias: 0,
  pedidosAtrasados: 0,
  slaComprasPct: 0,
  contratosAtivos: 0,
  contratosAVencer: 0,
  melhorFornecedor: "—",
  piorFornecedor: "—",
  volumePorCategoria: [],
  volumePorComprador: [],
  requisicoesPorCentroCusto: [],
};

export function IndicatorsPage() {
  const [period, setPeriod] = useState<ReportPeriod>("mes");
  const [data, setData] = useState<IndicatorSnapshot>(EMPTY_SNAPSHOT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (p: ReportPeriod) => {
    setLoading(true);
    setError(null);
    try {
      const snap = await fetchIndicators(p);
      setData(snap);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar indicadores.");
      setData(EMPTY_SNAPSHOT);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(period);
  }, [period, load]);

  const volumePorCategoria = useMemo(
    () =>
      data.volumePorCategoria.length > 0
        ? data.volumePorCategoria
        : [{ categoria: "Sem dados", valor: 0 }],
    [data.volumePorCategoria],
  );

  const volumePorComprador = useMemo(
    () =>
      data.volumePorComprador.length > 0
        ? data.volumePorComprador
        : [{ nome: "—", valor: 0 }],
    [data.volumePorComprador],
  );

  const requisicoesPorCentroCusto = useMemo(
    () =>
      data.requisicoesPorCentroCusto.length > 0
        ? data.requisicoesPorCentroCusto
        : [{ centro: "Sem dados", quantidade: 0 }],
    [data.requisicoesPorCentroCusto],
  );

  return (
    <div className="cp-indPage">
      <header className="cp-indHeader">
        <div>
          <h1 className="cp-indTitle">Indicadores</h1>
          <p className="cp-indDesc">
            KPIs agregados no servidor conforme o período (<code>GET /api/indicators?period=</code>
            ).
          </p>
          {error ? (
            <p className="cp-formError" role="alert">
              {error}{" "}
              <button type="button" className="cp-linkButton" onClick={() => void load(period)}>
                Tentar novamente
              </button>
            </p>
          ) : null}
        </div>
        <div className="cp-indPeriodBar" role="tablist" aria-label="Período">
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={period === p}
              className={`cp-indPeriodBtn ${period === p ? "cp-indPeriodBtn--active" : ""}`}
              onClick={() => setPeriod(p)}
            >
              {PERIOD_LABEL[p]}
            </button>
          ))}
        </div>
      </header>

      <p className="cp-indPeriodHint">
        Período selecionado: <strong>{PERIOD_LABEL[period]}</strong>
        {loading ? " · a carregar…" : ""}
      </p>

      <section className="cp-indKpiGrid">
        <article className="cp-indKpi">
          <span className="cp-indKpiLabel">Total comprado</span>
          <span className="cp-indKpiVal">{formatBRL(data.totalComprado)}</span>
        </article>
        <article className="cp-indKpi cp-indKpi--accent">
          <span className="cp-indKpiLabel">Economia em cotações</span>
          <span className="cp-indKpiVal">{formatBRL(data.economiaCotacoes)}</span>
        </article>
        <article className="cp-indKpi">
          <span className="cp-indKpiLabel">Tempo médio REQ (dias)</span>
          <span className="cp-indKpiVal">{data.tempoMedioReqDias.toFixed(1)}</span>
        </article>
        <article className="cp-indKpi cp-indKpi--warn">
          <span className="cp-indKpiLabel">Pedidos atrasados</span>
          <span className="cp-indKpiVal">{data.pedidosAtrasados}</span>
        </article>
        <article className="cp-indKpi">
          <span className="cp-indKpiLabel">SLA compras</span>
          <span className="cp-indKpiVal">{data.slaComprasPct}%</span>
        </article>
        <article className="cp-indKpi">
          <span className="cp-indKpiLabel">Contratos ativos</span>
          <span className="cp-indKpiVal">{data.contratosAtivos}</span>
        </article>
        <article className="cp-indKpi cp-indKpi--warn">
          <span className="cp-indKpiLabel">Contratos a vencer (90d)</span>
          <span className="cp-indKpiVal">{data.contratosAVencer}</span>
        </article>
        <article className="cp-indKpi cp-indKpi--wide">
          <span className="cp-indKpiLabel">Melhor / pior fornecedor (volume)</span>
          <span className="cp-indKpiDual">
            <span className="cp-indPos">{data.melhorFornecedor}</span>
            <span className="cp-indSep">·</span>
            <span className="cp-indNeg">{data.piorFornecedor}</span>
          </span>
        </article>
      </section>

      <div className="cp-indCharts">
        <div className="cp-indChartCard">
          <h3 className="cp-indChartTitle">Volume por categoria</h3>
          <div className="cp-indChartInner">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={volumePorCategoria}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => formatBRL(Number(v))} tick={{ fontSize: 10 }} />
                <YAxis
                  type="category"
                  dataKey="categoria"
                  width={130}
                  tick={{ fontSize: 10 }}
                  stroke="#64748b"
                />
                <Tooltip
                  formatter={(v: number) => [formatBRL(v), "Volume"]}
                  contentStyle={{ borderRadius: 12, fontSize: 12 }}
                />
                <Bar dataKey="valor" radius={[0, 6, 6, 0]} maxBarSize={22}>
                  {volumePorCategoria.map((_, i) => (
                    <Cell key={i} fill={BAR_COL} fillOpacity={0.85 - i * 0.06} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="cp-indChartCard">
          <h3 className="cp-indChartTitle">Volume por comprador</h3>
          <div className="cp-indChartInner">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={volumePorComprador}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="nome"
                  tick={{ fontSize: 10 }}
                  stroke="#94a3b8"
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={56}
                />
                <YAxis tickFormatter={(v) => formatBRL(Number(v))} tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(v: number) => [formatBRL(v), "Volume"]}
                  contentStyle={{ borderRadius: 12, fontSize: 12 }}
                />
                <Bar dataKey="valor" fill={BAR_COL} radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="cp-indChartCard cp-indChartCard--full">
        <h3 className="cp-indChartTitle">Requisições por centro de custo</h3>
        <div className="cp-indChartInner cp-indChartInner--short">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={requisicoesPorCentroCusto} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="centro" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
              <Tooltip
                formatter={(v: number) => [v, "Requisições"]}
                contentStyle={{ borderRadius: 12, fontSize: 12 }}
              />
              <Bar dataKey="quantidade" fill="var(--cp-orange-600)" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

import type { DashboardPayload } from "@/services/api/dashboardApi";
import { formatBRL } from "@/utils/format";

const severityClass: Record<string, string> = {
  danger: "cp-alertRow--danger",
  warning: "cp-alertRow--warning",
  info: "cp-alertRow--info",
};

type WidgetProps = Pick<
  DashboardPayload,
  "alerts" | "activityTimeline" | "suppliersTopDelays" | "contractsExpiringSoon"
>;

export function DashboardWidgets({
  alerts,
  activityTimeline,
  suppliersTopDelays,
  contractsExpiringSoon,
}: WidgetProps) {
  return (
    <div className="cp-dashWidgets">
      <section className="cp-dashPanel">
        <h3 className="cp-dashPanelTitle">Alertas importantes</h3>
        {alerts.length === 0 ? (
          <p className="cp-dashChartSub" style={{ margin: "0.75rem 0" }}>
            Sem alertas com base nos dados atuais.
          </p>
        ) : (
          <ul className="cp-alertList">
            {alerts.map((a) => (
              <li key={a.id} className={`cp-alertRow ${severityClass[a.severity] ?? ""}`}>
                <div className="cp-alertMain">
                  <span className="cp-alertTitle">{a.title}</span>
                  <span className="cp-alertDetail">{a.detail}</span>
                </div>
                <span className="cp-alertTime">{a.time}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="cp-dashPanel">
        <h3 className="cp-dashPanelTitle">Últimas movimentações</h3>
        {activityTimeline.length === 0 ? (
          <p className="cp-dashChartSub" style={{ margin: "0.75rem 0" }}>
            Ainda não há requisições recentes registadas.
          </p>
        ) : (
          <ul className="cp-timeline">
            {activityTimeline.map((t) => (
              <li key={t.id} className="cp-timelineItem">
                <span className="cp-timelineDot" aria-hidden />
                <div className="cp-timelineBody">
                  <div className="cp-timelineMeta">
                    <span className="cp-timelineWho">{t.who}</span>
                    <span className="cp-timelineWhen">{t.when}</span>
                  </div>
                  <p className="cp-timelineAction">
                    {t.action} — <strong>{t.ref}</strong>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="cp-dashPanel cp-dashPanel--table">
        <h3 className="cp-dashPanelTitle">Fornecedores com mais atrasos</h3>
        <div className="cp-dashTableWrap">
          {suppliersTopDelays.length === 0 ? (
            <p className="cp-dashChartSub" style={{ margin: "0.75rem 0" }}>
              Sem dados de atraso nos fornecedores cadastrados.
            </p>
          ) : (
            <table className="cp-dashTable">
              <thead>
                <tr>
                  <th>Fornecedor</th>
                  <th>Participações (12m)</th>
                  <th>Indicador atraso</th>
                </tr>
              </thead>
              <tbody>
                {suppliersTopDelays.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>
                      <span className="cp-badgeSoft cp-badgeSoft--warn">{s.delays}</span>
                    </td>
                    <td>{s.avgDaysLate.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className="cp-dashPanel cp-dashPanel--table">
        <h3 className="cp-dashPanelTitle">Contratos a vencer</h3>
        <div className="cp-dashTableWrap">
          {contractsExpiringSoon.length === 0 ? (
            <p className="cp-dashChartSub" style={{ margin: "0.75rem 0" }}>
              Nenhum contrato com término nos próximos 120 dias.
            </p>
          ) : (
            <table className="cp-dashTable">
              <thead>
                <tr>
                  <th>Contrato</th>
                  <th>Fornecedor</th>
                  <th>Término</th>
                  <th>Dias</th>
                  <th>Valor</th>
                </tr>
              </thead>
              <tbody>
                {contractsExpiringSoon.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="cp-mono">{c.id}</span>
                    </td>
                    <td>{c.supplier}</td>
                    <td>{new Date(c.endDate).toLocaleDateString("pt-BR")}</td>
                    <td>
                      <span
                        className={
                          c.daysLeft <= 45
                            ? "cp-badgeSoft cp-badgeSoft--danger"
                            : "cp-badgeSoft cp-badgeSoft--muted"
                        }
                      >
                        {c.daysLeft}
                      </span>
                    </td>
                    <td>{formatBRL(c.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}

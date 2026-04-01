import type { ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatBRLCompact } from "@/utils/format";

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="cp-dashChartCard">
      <header className="cp-dashChartHead">
        <h3 className="cp-dashChartTitle">{title}</h3>
        <p className="cp-dashChartSub">{subtitle}</p>
      </header>
      <div className="cp-dashChartBody">{children}</div>
    </section>
  );
}

export function DashboardCharts({
  requisitionsByStatus,
  purchasesByMonth,
}: {
  requisitionsByStatus: { status: string; qty: number; fill: string }[];
  purchasesByMonth: { month: string; valor: number }[];
}) {
  const reqData =
    requisitionsByStatus.length > 0
      ? requisitionsByStatus
      : [{ status: "Sem dados", qty: 0, fill: "#e2e8f0" }];
  const purData =
    purchasesByMonth.length > 0 ? purchasesByMonth : [{ month: "—", valor: 0 }];

  return (
    <div className="cp-dashChartsRow">
      <ChartCard
        title="Requisições por status"
        subtitle="Distribuição com base nos registos guardados no servidor"
      >
        <div className="cp-dashChartInner cp-dashChartInner--bar">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={reqData}
              layout="vertical"
              margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <YAxis
                type="category"
                dataKey="status"
                width={118}
                tick={{ fontSize: 11 }}
                stroke="#64748b"
              />
              <Tooltip
                cursor={{ fill: "rgba(10, 31, 60, 0.06)" }}
                formatter={(value: number) => [value, "Quantidade"]}
                labelStyle={{ fontWeight: 700 }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="qty" radius={[0, 6, 6, 0]} maxBarSize={18}>
                {reqData.map((entry) => (
                  <Cell key={entry.status} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        title="Compras por período"
        subtitle="Volume por mês a partir dos pedidos com valor e data"
      >
        <div className="cp-dashChartInner cp-dashChartInner--area">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={purData}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="cpAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#143a6b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#143a6b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <YAxis
                tick={{ fontSize: 11 }}
                stroke="#94a3b8"
                tickFormatter={(v) => formatBRLCompact(Number(v))}
              />
              <Tooltip
                formatter={(value: number) => [formatBRLCompact(value), "Volume"]}
                labelFormatter={(label) => `Mês: ${label}`}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="valor"
                stroke="#0a1f3c"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#cpAreaGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
}

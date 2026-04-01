import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useNotifications } from "@/contexts/NotificationContext";
import { labelNotificationKind } from "@/labels/notificationLabels";
import type { NotificationKind, NotificationSeverity } from "@/types/notification";
import "@/styles/notifications.css";

const KINDS: NotificationKind[] = [
  "contrato",
  "pedido",
  "requisicao",
  "cotacao",
  "fornecedor",
];

function severityClass(s: NotificationSeverity): string {
  if (s === "danger") return "cp-notifItem--danger";
  if (s === "warning") return "cp-notifItem--warn";
  return "cp-notifItem--info";
}

export function NotificationsCenterPage() {
  const { items, unreadCount: nãoLidas, markAsRead: marcarLida, markAllAsRead: marcarTodas } =
    useNotifications();
  const [filtroTipo, setFiltroTipo] = useState<NotificationKind | "">("");
  const [sóNaoLidas, setSóNaoLidas] = useState(false);

  const filtered = useMemo(() => {
    return items.filter((n) => {
      if (filtroTipo && n.kind !== filtroTipo) return false;
      if (sóNaoLidas && n.lida) return false;
      return true;
    });
  }, [items, filtroTipo, sóNaoLidas]);

  return (
    <div className="cp-notifPage">
      <header className="cp-notifHeader">
        <div>
          <h1 className="cp-notifTitle">Central de notificações</h1>
          <p className="cp-notifDesc">
            Alertas operacionais e de governança. Integração futura com fila em tempo real / push.{" "}
            <strong>{nãoLidas}</strong> não lida(s).
          </p>
        </div>
        <button
          type="button"
          className="cp-btn cp-btn--ghost"
          disabled={nãoLidas === 0}
          onClick={marcarTodas}
        >
          Marcar todas como lidas
        </button>
      </header>

      <div className="cp-notifFilters">
        <label className="cp-notifField">
          <span>Tipo</span>
          <select
            className="cp-notifInput"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value as NotificationKind | "")}
          >
            <option value="">Todos</option>
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {labelNotificationKind(k)}
              </option>
            ))}
          </select>
        </label>
        <label className="cp-notifCheck">
          <input type="checkbox" checked={sóNaoLidas} onChange={(e) => setSóNaoLidas(e.target.checked)} />
          Somente não lidas
        </label>
      </div>

      <ul className="cp-notifList">
        {filtered.map((n) => (
          <li
            key={n.id}
            className={`cp-notifItem ${severityClass(n.severity)} ${n.lida ? "cp-notifItem--read" : ""}`}
          >
            <div className="cp-notifItemMain">
              <div className="cp-notifItemTop">
                <span className="cp-notifKind">{labelNotificationKind(n.kind)}</span>
                {!n.lida ? <span className="cp-notifDot" aria-hidden /> : null}
                <time className="cp-notifTime" dateTime={n.dataHora}>
                  {new Date(n.dataHora).toLocaleString("pt-BR")}
                </time>
              </div>
              <h2 className="cp-notifItemTitle">{n.titulo}</h2>
              <p className="cp-notifItemDesc">{n.descricao}</p>
              <div className="cp-notifItemActions">
                {n.linkTo ? (
                  <Link to={n.linkTo} className="cp-notifLink">
                    Abrir módulo
                  </Link>
                ) : null}
                {!n.lida ? (
                  <button type="button" className="cp-notifMarkBtn" onClick={() => marcarLida(n.id)}>
                    Marcar como lida
                  </button>
                ) : (
                  <span className="cp-notifReadLbl">Lida</span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      {filtered.length === 0 ? (
        <p className="cp-notifEmpty">Nenhuma notificação com os filtros atuais.</p>
      ) : null}
    </div>
  );
}

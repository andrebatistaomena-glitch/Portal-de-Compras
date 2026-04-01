import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { IconBell } from "@/components/layout/menuIcons";
import { useNotifications } from "@/contexts/NotificationContext";
import { labelPerfil } from "@/app/userLabels";

export function AppHeader() {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const initials = useMemo(() => {
    if (!user?.nome) return "?";
    const parts = user.nome.split(" ").filter(Boolean);
    const a = parts[0]?.[0] ?? "";
    const b = parts[1]?.[0] ?? "";
    return (a + b).toUpperCase() || a.toUpperCase();
  }, [user]);

  if (!user) return null;

  return (
    <header className="cp-header">
      <div className="cp-headerLeft">
        <div className="cp-headerTitles">
          <h1 className="cp-headerProduct">Certa Procurement</h1>
          <p className="cp-headerSubtitle">
            Portal corporativo de compras e suprimentos
          </p>
        </div>
      </div>

      <div className="cp-headerRight">
        <label className="cp-searchWrap cp-searchWrap--header" htmlFor="globalSearch">
          <span className="cp-searchIcon" aria-hidden>
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path
                fill="currentColor"
                d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C8.01 14 6 11.99 6 9.5S8.01 5 10.5 5 15 7.01 15 9.5 12.99 14 10.5 14z"
              />
            </svg>
          </span>
          <input
            id="globalSearch"
            className="cp-searchInput"
            placeholder="Busca global — requisições, fornecedores, contratos..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </label>

        <button
          type="button"
          className="cp-iconButton"
          title="Notificações"
          onClick={() => navigate("/notificacoes")}
        >
          <IconBell />
          {unreadCount > 0 ? (
            <span className="cp-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
          ) : null}
        </button>

        {/* Perfil no rodapé da sidebar no desktop; no mobile o rodapé some — atalho compacto */}
        <div className="cp-headerMobileUser" aria-label="Conta">
          <button
            type="button"
            className="cp-headerMobileAvatar"
            title="Minha conta"
            onClick={() => navigate("/configuracoes")}
          >
            {initials}
          </button>
          <div className="cp-headerMobileMeta">
            <span className="cp-headerMobileName">{user.nome}</span>
            <span className="cp-headerMobileRole">
              {labelPerfil(user.perfil)}
            </span>
          </div>
          <button
            type="button"
            className="cp-headerMobileLogout"
            title="Sair"
            aria-label="Sair"
            onClick={() => logout()}
          >
            ⎋
          </button>
        </div>
      </div>
    </header>
  );
}

import { useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { navItemsForRole } from "@/app/navigation";
import { SIDEBAR_LUCIDE_BY_ID } from "@/app/sidebarLucideIcons";
import { labelPerfil } from "@/app/userLabels";
import { SidebarBrandLogo } from "@/components/layout/SidebarBrandLogo";

export function AppSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [logoOk, setLogoOk] = useState(true);

  const initials = useMemo(() => {
    if (!user?.nome) return "?";
    const parts = user.nome.split(" ").filter(Boolean);
    const a = parts[0]?.[0] ?? "";
    const b = parts[1]?.[0] ?? "";
    return (a + b).toUpperCase() || a.toUpperCase();
  }, [user]);

  if (!user) return null;

  const items = navItemsForRole(user.perfil);

  return (
    <aside
      className={`cp-sidebar sidebar no-print${collapsed ? " sidebar--collapsed" : ""}`}
      aria-label="Navegação principal"
    >
      <div className="sidebar__logo">
        {logoOk ? (
          <img
            src="/branding/certa-procurement-logo.png"
            alt=""
            className="sidebar__logoImg"
            decoding="async"
            onError={() => setLogoOk(false)}
          />
        ) : (
          <span className="sidebar__logoFallback" aria-hidden>
            <SidebarBrandLogo />
          </span>
        )}
        <span className="sidebar__logoText">Certa Procurement</span>
      </div>

      <nav className="sidebar__menuWrap" aria-label="Menu">
        <ul className="sidebar__menu">
          {items.map((item) => {
            const lucideName = SIDEBAR_LUCIDE_BY_ID[item.id] ?? "circle";
            return (
              <li key={item.id} className="sidebar__menuItem">
                <NavLink
                  to={item.path}
                  end={item.path === "/dashboard"}
                  className={({ isActive }) =>
                    `sidebar__menuLink${isActive ? " active" : ""}`
                  }
                >
                  <i className={`icon-${lucideName}`} aria-hidden />
                  <span className="sidebar__menuLabel">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar__footerBlock">
        <button
          type="button"
          className="sidebar__collapseBtn"
          title={collapsed ? "Expandir menu" : "Recolher menu"}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((c) => !c)}
        >
          ‹
        </button>

        <div className="sidebar-footer">
          <div className="user">
            <button
              type="button"
              className="avatar"
              title="Minha conta"
              onClick={() => navigate("/configuracoes")}
            >
              {initials}
            </button>

            <button
              type="button"
              className="user-info"
              onClick={() => navigate("/configuracoes")}
            >
              <span className="name">{user.nome}</span>
              <span className="role">
                {labelPerfil(user.perfil)}
                {user.area ? ` · ${user.area}` : ""}
              </span>
            </button>

            <button
              type="button"
              className="logout"
              title="Sair"
              aria-label="Sair"
              onClick={() => logout()}
            >
              ⎋
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

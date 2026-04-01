import { BUYER_MENU_IDS, MENU_ITEMS } from "./sidebarMenuItems";

export default function Sidebar({ activeMenu, setActiveMenu, currentUser }) {
  const isAdmin = currentUser?.perfil === "admin";
  const visibleItems = isAdmin ? MENU_ITEMS : MENU_ITEMS.filter((i) => BUYER_MENU_IDS.has(i.id));

  return (
    <aside className="sidebar no-print">
      <div className="sidebarTop">
        <span className="sidebarBrandText">CP</span>
      </div>

      <nav className="sidebarNav">
        {visibleItems.map((item) => (
          <button
            key={item.id}
            className={`menuItem ${activeMenu === item.id ? "active" : ""}`}
            onClick={() => setActiveMenu(item.id)}
            title={item.label}
          >
            <span className="menuIcon">{item.icon}</span>
            <span className="menuText">{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}

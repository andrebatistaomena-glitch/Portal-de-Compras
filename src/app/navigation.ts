import type { UserRole } from "@/types/user";

export interface NavItem {
  id: string;
  path: string;
  label: string;
  /** Se definido, apenas estes perfis veem o item; se omitido, todos autenticados */
  roles?: UserRole[];
}

/**
 * Navegação principal — alinhada ao produto Certa Procurement.
 * Comprador não vê Usuários nem Integrações (governança centralizada no admin).
 */
export const MAIN_NAV: NavItem[] = [
  { id: "dashboard", path: "/dashboard", label: "Dashboard" },
  { id: "compras_mensais", path: "/compras-mensais", label: "Compras mensais" },
  { id: "requisicoes", path: "/requisicoes", label: "Requisições" },
  { id: "cotacoes", path: "/cotacoes", label: "Cotações" },
  { id: "fornecedores", path: "/fornecedores", label: "Fornecedores" },
  { id: "pedidos", path: "/pedidos", label: "Pedidos / Follow-up" },
  { id: "contratos", path: "/contratos", label: "Contratos" },
  { id: "indicadores", path: "/indicadores", label: "Indicadores" },
  {
    id: "usuarios",
    path: "/usuarios",
    label: "Usuários",
    roles: ["administrador"],
  },
  { id: "notificacoes", path: "/notificacoes", label: "Notificações" },
  {
    id: "integracoes",
    path: "/integracoes",
    label: "Integrações",
    roles: ["administrador"],
  },
  { id: "configuracoes", path: "/configuracoes", label: "Configurações" },
];

export function navItemsForRole(perfil: UserRole): NavItem[] {
  return MAIN_NAV.filter((item) => {
    if (!item.roles?.length) return true;
    return item.roles.includes(perfil);
  });
}

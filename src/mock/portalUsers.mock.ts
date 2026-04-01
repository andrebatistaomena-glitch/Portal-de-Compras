import type { PortalUser, PortalUserStatus, UserRole } from "@/types/user";

export function labelRole(r: UserRole): string {
  return r === "administrador" ? "Administrador" : "Comprador";
}

export function labelUserStatus(s: PortalUserStatus): string {
  return s === "ativo" ? "Ativo" : "Inativo";
}

export const MOCK_PORTAL_USERS: PortalUser[] = [
  {
    id: "usr-admin-1",
    nome: "Marina Alves",
    email: "marina.alves@certa.com.br",
    perfil: "administrador",
    status: "ativo",
    area: "Suprimentos",
    telefone: "+55 11 4000-1001",
    dataCadastro: "2024-01-15",
  },
  {
    id: "usr-buyer-1",
    nome: "Ricardo Mendes",
    email: "ricardo.mendes@certa.com.br",
    perfil: "comprador",
    status: "ativo",
    area: "Compras Indiretas",
    telefone: "+55 11 4000-1002",
    dataCadastro: "2024-03-22",
  },
  {
    id: "usr-legacy-andre",
    nome: "André Omena",
    email: "andre.omena@certacon.com.br",
    perfil: "administrador",
    status: "ativo",
    area: "Suprimentos",
    telefone: "+55 11 4000-1010",
    dataCadastro: "2023-08-01",
  },
  {
    id: "usr-4",
    nome: "Camila Duarte",
    email: "camila.duarte@certa.com.br",
    perfil: "comprador",
    status: "ativo",
    area: "Compras diretas",
    telefone: "+55 11 4000-1020",
    dataCadastro: "2025-06-10",
  },
  {
    id: "usr-5",
    nome: "Felipe Amaral",
    email: "felipe.amaral@certa.com.br",
    perfil: "comprador",
    status: "inativo",
    area: "Logística",
    telefone: "+55 11 4000-1030",
    dataCadastro: "2022-11-05",
  },
];

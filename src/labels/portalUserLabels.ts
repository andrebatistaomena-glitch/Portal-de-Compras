import type { PortalUserStatus, UserRole } from "@/types/user";

export function labelRole(r: UserRole): string {
  return r === "administrador" ? "Administrador" : "Comprador";
}

export function labelUserStatus(s: PortalUserStatus): string {
  return s === "ativo" ? "Ativo" : "Inativo";
}

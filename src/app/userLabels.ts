import type { UserRole } from "@/types/user";

export function labelPerfil(perfil: UserRole): string {
  if (perfil === "administrador") return "Administrador";
  return "Comprador";
}

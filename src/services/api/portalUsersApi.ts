import type { PortalUser } from "@/types/user";
import { apiJson } from "@/services/api/apiClient";

export async function fetchPortalUsers(): Promise<PortalUser[]> {
  return apiJson<PortalUser[]>("/api/portal-users");
}

export async function createPortalUser(body: {
  email: string;
  nome: string;
  senha: string;
  perfil: string;
  area?: string;
  telefone?: string;
}): Promise<{ ok: boolean; id: string }> {
  return apiJson("/api/portal-users", { method: "POST", body: JSON.stringify(body) });
}

export async function patchPortalUser(
  id: string,
  patch: Partial<{
    nome: string;
    perfil: string;
    status: string;
    area: string;
    telefone: string;
    senha: string;
  }>,
): Promise<void> {
  await apiJson(`/api/portal-users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

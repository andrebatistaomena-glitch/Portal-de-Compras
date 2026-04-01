import type { AuthUser } from "@/types/user";
import type { UserRole } from "@/types/user";

/** Resposta do servidor (SQLite) — perfil guardado como admin | comprador */
interface ApiSessionUser {
  id: string;
  nome: string;
  email: string;
  perfil: string;
}

function mapPerfil(api: string): UserRole {
  if (api === "admin" || api === "administrador") return "administrador";
  return "comprador";
}

export function mapApiUserToAuth(u: ApiSessionUser): AuthUser {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    perfil: mapPerfil(u.perfil),
  };
}

async function parseJsonError(res: Response): Promise<string> {
  try {
    const j = (await res.json()) as { error?: string };
    return j.error ?? res.statusText;
  } catch {
    return res.statusText;
  }
}

/**
 * Autenticação com sessão HTTP (cookie) no mesmo site — requer proxy `/api` → servidor Express.
 */
export async function getSessionFromApi(): Promise<AuthUser | null> {
  const res = await fetch("/api/auth/me", {
    credentials: "include",
  });
  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) return null;
  const data = (await res.json()) as ApiSessionUser | null;
  if (!data || !data.id) return null;
  return mapApiUserToAuth(data);
}

export async function loginWithApi(email: string, senha: string): Promise<AuthUser> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), senha }),
  });
  if (!res.ok) {
    throw new Error(await parseJsonError(res));
  }
  const body = (await res.json()) as { user: ApiSessionUser };
  return mapApiUserToAuth(body.user);
}

export async function logoutApi(): Promise<void> {
  await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
  });
}

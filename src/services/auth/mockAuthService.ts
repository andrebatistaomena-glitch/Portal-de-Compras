import { MOCK_PASSWORDS, MOCK_USERS } from "@/mock/mockUsers";
import type { AuthUser } from "@/types/user";

const STORAGE_KEY = "certa_procurement_session_v1";

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function persistUser(user: AuthUser | null): void {
  if (!user) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

/**
 * Login mockado (futuro: POST /api/auth/login → token JWT).
 * Normaliza e-mail para comparação case-insensitive.
 */
export async function loginWithMock(email: string, password: string): Promise<AuthUser> {
  let normalized = email.trim().toLowerCase();
  /** Compatível com login antigo que usava só o usuário "joao" */
  if (normalized === "joao") {
    normalized = "joao@certacon.com.br";
  }
  const user = MOCK_USERS.find((u) => u.email.toLowerCase() === normalized);
  const senhaOk = (MOCK_PASSWORDS as readonly string[]).includes(password);
  if (!user || !senhaOk) {
    throw new Error("E-mail ou senha inválidos.");
  }
  persistUser(user);
  return user;
}

export function logoutMock(): void {
  persistUser(null);
}

import type { AuthUser } from "@/types/user";
import {
  getSessionFromApi,
  loginWithApi,
  logoutApi,
} from "@/services/auth/apiAuthService";

/** O portal usa sempre sessão no servidor (`/api/auth/*`). Requer `npm run server`. */
export function useSessionAuth(): boolean {
  return true;
}

export async function resolveSession(): Promise<AuthUser | null> {
  return getSessionFromApi();
}

export async function login(email: string, password: string): Promise<AuthUser> {
  return loginWithApi(email, password);
}

export async function logout(): Promise<void> {
  await logoutApi();
}

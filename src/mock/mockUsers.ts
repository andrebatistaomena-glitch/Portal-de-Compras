import type { AuthUser } from "@/types/user";

/**
 * Usuários para login MOCKADO (sem API).
 * Inclui exemplos "Certa" e os mesmos e-mails do portal antigo para você não ficar preso a personagem fictício.
 * Futuro: substituir por POST /api/auth/login.
 */
export const MOCK_USERS: AuthUser[] = [
  {
    id: "usr-admin-1",
    nome: "Marina Alves",
    email: "marina.alves@certa.com.br",
    perfil: "administrador",
    area: "Suprimentos",
    telefone: "+55 11 4000-1001",
  },
  {
    id: "usr-buyer-1",
    nome: "Ricardo Mendes",
    email: "ricardo.mendes@certa.com.br",
    perfil: "comprador",
    area: "Compras Indiretas",
    telefone: "+55 11 4000-1002",
  },
  /** Mesmos e-mails do projeto legado (Mapa de Cotação) — senha demo: 123456 */
  {
    id: "usr-legacy-andre",
    nome: "André Omena",
    email: "andre.omena@certacon.com.br",
    perfil: "administrador",
    area: "Suprimentos",
  },
  {
    id: "usr-legacy-fabio",
    nome: "Fábio Souza",
    email: "fabio.souza@certacon.com.br",
    perfil: "comprador",
    area: "Compras",
  },
  {
    id: "usr-legacy-joao",
    nome: "João",
    email: "joao@certacon.com.br",
    perfil: "comprador",
    area: "Operações",
  },
];

/** Senhas aceitas no mock (qualquer usuário da lista acima) */
export const MOCK_PASSWORDS = ["Certa2025!", "123456"] as const;

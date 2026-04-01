/** Perfil de acesso no portal Certa Procurement */
export type UserRole = "administrador" | "comprador";

export interface AuthUser {
  id: string;
  nome: string;
  email: string;
  perfil: UserRole;
  area?: string;
  telefone?: string;
}

/** Usuário do diretório (gestão — tela admin) */
export type PortalUserStatus = "ativo" | "inativo";

export interface PortalUser {
  id: string;
  nome: string;
  email: string;
  perfil: UserRole;
  status: PortalUserStatus;
  area: string;
  telefone: string;
  dataCadastro: string;
}

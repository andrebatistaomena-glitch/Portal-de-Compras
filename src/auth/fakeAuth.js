const USERS = [
  {
    id: "user_001",
    nome: "André Omena",
    email: "andre.omena@certacon.com.br",
    senha: "123456",
    perfil: "comprador",
  },
  {
    id: "user_002",
    nome: "Fabio Souza",
    email: "fabio.souza@certacon.com.br",
    senha: "123456",
    perfil: "comprador",
  },
  {
    id: "user_003",
    nome: "João Souza",
    email: "joao",
    senha: "123456",
    perfil: "comprador",
  },
];

const STORAGE_KEY = "portal_current_user";

export function login(email, senha) {
  const user = USERS.find(
    (item) =>
      item.email.toLowerCase() === String(email).trim().toLowerCase() &&
      item.senha === senha
  );

  if (!user) return null;

  const safeUser = {
    id: user.id,
    nome: user.nome,
    email: user.email,
    perfil: user.perfil,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export function logout() {
  localStorage.removeItem(STORAGE_KEY);
}

export function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
const API_BASE = import.meta.env.DEV
  ? import.meta.env.VITE_API_URL || "http://localhost:3001"
  : "";

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Erro ${res.status}`);
  }
  return res.json();
}

// ========== AUTH ==========

export async function me() {
  return request("/api/auth/me", { method: "GET" });
}

export async function login(email, senha) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });
}

export async function logout() {
  return request("/api/auth/logout", { method: "POST", body: "{}" });
}

/** Lista todas as cotações */
export async function getCotacoes() {
  return request("/api/cotacoes");
}

/** Salva ou atualiza uma cotação (payload com uid, id, data, suppliers, rows, subtotal, compradorId, compradorNome) */
export async function saveCotacao(payload) {
  return request("/api/cotacoes", {
    method: "POST",
    body: JSON.stringify({
      uid: payload.uid,
      id: payload.id,
      data: payload.data,
      suppliers: payload.suppliers,
      rows: payload.rows,
      subtotal: payload.subtotal,
      compradorId: payload.compradorId,
      compradorNome: payload.compradorNome,
    }),
  });
}

/** Busca dados de Compras Mensais por mês e unidade */
export async function getCompras(mes, unidade) {
  return request(`/api/compras/${encodeURIComponent(mes)}/${encodeURIComponent(unidade)}`);
}

/** Salva dados de Compras Mensais (payload = objeto completo do buildPayload) */
export async function saveCompras(mes, unidade, payload) {
  return request("/api/compras", {
    method: "POST",
    body: JSON.stringify({ mes, unidade, payload }),
  });
}

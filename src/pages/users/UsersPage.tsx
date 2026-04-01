import { useCallback, useEffect, useMemo, useState } from "react";
import { UserDrawer } from "@/components/users/UserDrawer";
import { RoleBadge, UserStatusBadge } from "@/components/users/UserBadges";
import { createPortalUser, fetchPortalUsers } from "@/services/api/portalUsersApi";
import type { PortalUser, PortalUserStatus, UserRole } from "@/types/user";
import "@/styles/users.css";

export function UsersPage() {
  const [users, setUsers] = useState<PortalUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [perfil, setPerfil] = useState<UserRole | "">("");
  const [statusFiltro, setStatusFiltro] = useState<PortalUserStatus | "">("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<PortalUser | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [form, setForm] = useState({
    nome: "",
    email: "",
    senha: "",
    perfil: "comprador" as UserRole,
    area: "",
    telefone: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchPortalUsers();
      setUsers(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar utilizadores.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (perfil && u.perfil !== perfil) return false;
      if (statusFiltro && u.status !== statusFiltro) return false;
      if (busca.trim()) {
        const q = busca.trim().toLowerCase();
        const hay = `${u.nome} ${u.email} ${u.area}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [busca, perfil, statusFiltro, users]);

  const kpis = useMemo(() => {
    const admins = users.filter((u) => u.perfil === "administrador").length;
    const buyers = users.filter((u) => u.perfil === "comprador").length;
    const ativos = users.filter((u) => u.status === "ativo").length;
    return { admins, buyers, ativos, total: users.length };
  }, [users]);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);
    try {
      await createPortalUser({
        nome: form.nome.trim(),
        email: form.email.trim(),
        senha: form.senha,
        perfil: form.perfil,
        area: form.area.trim() || undefined,
        telefone: form.telefone.trim() || undefined,
      });
      setModalOpen(false);
      setForm({
        nome: "",
        email: "",
        senha: "",
        perfil: "comprador",
        area: "",
        telefone: "",
      });
      await load();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Não foi possível criar o utilizador.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="cp-usrPage">
      <header className="cp-usrHeader">
        <div>
          <h1 className="cp-usrTitle">Usuários e perfis</h1>
          <p className="cp-usrDesc">
            Diretório servido por <code>GET /api/portal-users</code> (requer sessão de administrador).
          </p>
          {error ? (
            <p className="cp-formError" role="alert">
              {error}{" "}
              <button type="button" className="cp-linkButton" onClick={() => void load()}>
                Tentar novamente
              </button>
            </p>
          ) : null}
        </div>
        <button type="button" className="cp-btn cp-btn--primary" onClick={() => setModalOpen(true)}>
          Novo utilizador
        </button>
      </header>

      <div className="cp-usrKpiRow">
        <article className="cp-usrKpi">
          <span className="cp-usrKpiLabel">Total</span>
          <span className="cp-usrKpiVal">{loading ? "…" : kpis.total}</span>
        </article>
        <article className="cp-usrKpi">
          <span className="cp-usrKpiLabel">Ativos</span>
          <span className="cp-usrKpiVal">{loading ? "…" : kpis.ativos}</span>
        </article>
        <article className="cp-usrKpi">
          <span className="cp-usrKpiLabel">Administradores</span>
          <span className="cp-usrKpiVal">{loading ? "…" : kpis.admins}</span>
        </article>
        <article className="cp-usrKpi">
          <span className="cp-usrKpiLabel">Compradores</span>
          <span className="cp-usrKpiVal">{loading ? "…" : kpis.buyers}</span>
        </article>
      </div>

      <div className="cp-usrFilters">
        <div className="cp-usrFiltersGrid">
          <label className="cp-usrField">
            <span>Busca</span>
            <input
              type="search"
              className="cp-usrInput"
              placeholder="Nome, e-mail, área..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>
          <label className="cp-usrField">
            <span>Perfil</span>
            <select
              className="cp-usrInput"
              value={perfil}
              onChange={(e) => setPerfil(e.target.value as UserRole | "")}
            >
              <option value="">Todos</option>
              <option value="administrador">Administrador</option>
              <option value="comprador">Comprador</option>
            </select>
          </label>
          <label className="cp-usrField">
            <span>Status</span>
            <select
              className="cp-usrInput"
              value={statusFiltro}
              onChange={(e) => setStatusFiltro(e.target.value as PortalUserStatus | "")}
            >
              <option value="">Todos</option>
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>
          </label>
        </div>
      </div>

      <div className="cp-usrTableCard">
        <div className="cp-usrTableToolbar">
          <span className="cp-usrCount">
            {loading ? "A carregar…" : `${filtered.length} utilizador(es)`}
          </span>
        </div>
        <div className="cp-usrTableWrap">
          <table className="cp-usrTable">
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Perfil</th>
                <th>Status</th>
                <th>Área</th>
                <th>Telefone</th>
                <th>Cadastro</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  className="cp-usrRow"
                  onClick={() => {
                    setSelected(u);
                    setDrawerOpen(true);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(u);
                      setDrawerOpen(true);
                    }
                  }}
                >
                  <td>
                    <span className="cp-usrName">{u.nome}</span>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <RoleBadge role={u.perfil} />
                  </td>
                  <td>
                    <UserStatusBadge status={u.status} />
                  </td>
                  <td>{u.area}</td>
                  <td className="cp-usrMono">{u.telefone}</td>
                  <td>{new Date(u.dataCadastro).toLocaleDateString("pt-BR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 ? (
          <p className="cp-usrEmpty">Nenhum utilizador no filtro.</p>
        ) : null}
      </div>

      <UserDrawer open={drawerOpen} user={selected} onClose={() => setDrawerOpen(false)} />

      {modalOpen ? (
        <>
          <button
            type="button"
            className="cp-modalScrim"
            aria-label="Fechar"
            onClick={() => {
              setModalOpen(false);
              setCreateError(null);
            }}
          />
          <div className="cp-modal" role="dialog" aria-modal="true" aria-labelledby="newUserTitle">
            <header className="cp-modalHead">
              <h2 id="newUserTitle">Novo utilizador</h2>
              <button
                type="button"
                className="cp-drawerClose"
                onClick={() => {
                  setModalOpen(false);
                  setCreateError(null);
                }}
              >
                ×
              </button>
            </header>
            <form className="cp-modalBody" onSubmit={(e) => void handleCreateUser(e)}>
              {createError ? (
                <p className="cp-formError" role="alert">
                  {createError}
                </p>
              ) : null}
              <label className="cp-setField">
                <span>Nome</span>
                <input
                  className="cp-setInput"
                  value={form.nome}
                  onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                  required
                />
              </label>
              <label className="cp-setField">
                <span>E-mail</span>
                <input
                  type="email"
                  className="cp-setInput"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                />
              </label>
              <label className="cp-setField">
                <span>Senha inicial</span>
                <input
                  type="password"
                  className="cp-setInput"
                  value={form.senha}
                  onChange={(e) => setForm((f) => ({ ...f, senha: e.target.value }))}
                  required
                  minLength={4}
                />
              </label>
              <label className="cp-setField">
                <span>Perfil</span>
                <select
                  className="cp-setInput"
                  value={form.perfil}
                  onChange={(e) => setForm((f) => ({ ...f, perfil: e.target.value as UserRole }))}
                >
                  <option value="comprador">Comprador</option>
                  <option value="administrador">Administrador</option>
                </select>
              </label>
              <label className="cp-setField">
                <span>Área (opcional)</span>
                <input
                  className="cp-setInput"
                  value={form.area}
                  onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
                />
              </label>
              <label className="cp-setField">
                <span>Telefone (opcional)</span>
                <input
                  className="cp-setInput"
                  value={form.telefone}
                  onChange={(e) => setForm((f) => ({ ...f, telefone: e.target.value }))}
                />
              </label>
              <div className="cp-setActions" style={{ marginTop: "1rem" }}>
                <button type="submit" className="cp-btn cp-btn--primary" disabled={creating}>
                  {creating ? "A criar…" : "Criar utilizador"}
                </button>
                <button
                  type="button"
                  className="cp-btn cp-btn--ghost"
                  onClick={() => {
                    setModalOpen(false);
                    setCreateError(null);
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </>
      ) : null}
    </div>
  );
}

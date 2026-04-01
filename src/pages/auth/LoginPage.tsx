import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import "@/styles/login-screen.css";

export function LoginPage() {
  const { user, login, loading } = useAuth();
  const location = useLocation();
  const from =
    (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const year = new Date().getFullYear();

  if (!loading && user) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setSubmitting(true);
    try {
      await login(email, senha);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao entrar.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <aside className="login-brand-panel">
        <div className="brand-top">
          <div className="brand-badge" aria-hidden>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6l7-3z" />
              <path d="m9.5 12 1.8 1.8 3.7-4.3" />
            </svg>
          </div>

          <span className="brand-name">Certa Procurement</span>
        </div>

        <div className="brand-content">
          <h1>Gestão de compras inteligente e centralizada</h1>
          <p>
            Controle requisições, fornecedores, cotações, contratos e entregas em uma única
            plataforma.
          </p>
        </div>

        <div className="brand-footer">© {year} Certa Procurement. Todos os direitos reservados.</div>
      </aside>

      <main className="login-form-panel">
        <div className="login-card">
          <h2>Entrar</h2>
          <p className="login-subtitle">Acesse sua conta para continuar</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">E-mail ou utilizador</label>
              <input
                id="email"
                type="text"
                autoComplete="username"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ex.: andre.omena@certacon.com.br"
                disabled={submitting}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite a sua senha"
                disabled={submitting}
                required
              />
            </div>

            {erro ? (
              <div className="login-form-error" role="alert">
                {erro}
              </div>
            ) : null}

            <button type="submit" className="login-button" disabled={submitting}>
              {submitting ? "A entrar…" : "Entrar"}
            </button>

            <Link to="/recuperar-senha" className="forgot-password">
              Esqueci minha senha
            </Link>

            <p className="demo-text">
              <strong>Servidor e SQLite</strong> — o login usa a API (<code>/api/auth/login</code>
              ). Utilizadores seed em <code>server/data/</code>. Ex.:{" "}
              <code>andre.omena@certacon.com.br</code> ou <code>joao</code>. Senha padrão seed:{" "}
              <code>123456</code>. É necessário <code>npm run server</code> com o front apontado para
              a API.
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}

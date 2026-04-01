import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  submitNewPassword,
  validateResetToken,
} from "@/services/auth/passwordResetApi";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";

  const [checking, setChecking] = useState(true);
  const [tokenOk, setTokenOk] = useState(false);
  const [senha, setSenha] = useState("");
  const [senha2, setSenha2] = useState("");
  const [erro, setErro] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        setTokenOk(false);
        setChecking(false);
        return;
      }
      const ok = await validateResetToken(token);
      if (!cancelled) {
        setTokenOk(ok);
        setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    if (senha.length < 6) {
      setErro("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (senha !== senha2) {
      setErro("As senhas não coincidem.");
      return;
    }
    setSubmitting(true);
    try {
      await submitNewPassword(token, senha);
      setDone(true);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível alterar a senha.");
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="cp-authPage">
        <div className="cp-authBackdrop" aria-hidden />
        <div className="cp-authCard cp-authCard--narrow">
          <p className="cp-authSubtitle" style={{ margin: 0 }}>
            A verificar o link…
          </p>
        </div>
      </div>
    );
  }

  if (!token || !tokenOk) {
    return (
      <div className="cp-authPage">
        <div className="cp-authBackdrop" aria-hidden />
        <div className="cp-authCard cp-authCard--narrow">
          <div className="cp-authBrand">
            <div className="cp-authLogo">CP</div>
            <div>
              <h1 className="cp-authTitle">Link inválido</h1>
              <p className="cp-authSubtitle">
                O link expirou ou já foi utilizado. Solicite uma nova recuperação de senha.
              </p>
            </div>
          </div>
          <Link to="/recuperar-senha" className="cp-btn cp-btn--primary" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
            Pedir novo link
          </Link>
          <div className="cp-authLinks" style={{ marginTop: 16 }}>
            <Link to="/login" className="cp-link">
              Voltar ao login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="cp-authPage">
        <div className="cp-authBackdrop" aria-hidden />
        <div className="cp-authCard cp-authCard--narrow">
          <div className="cp-authBrand">
            <div className="cp-authLogo">CP</div>
            <div>
              <h1 className="cp-authTitle">Senha atualizada</h1>
              <p className="cp-authSubtitle">Já pode entrar com a nova senha.</p>
            </div>
          </div>
          <Link to="/login" className="cp-btn cp-btn--primary" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
            Ir para o login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cp-authPage">
      <div className="cp-authBackdrop" aria-hidden />
      <div className="cp-authCard cp-authCard--narrow">
        <div className="cp-authBrand">
          <div className="cp-authLogo">CP</div>
          <div>
            <h1 className="cp-authTitle">Nova senha</h1>
            <p className="cp-authSubtitle">Defina uma senha segura para a sua conta.</p>
          </div>
        </div>

        <form className="cp-authForm" onSubmit={handleSubmit}>
          <div className="cp-field">
            <label htmlFor="np1">Nova senha</label>
            <input
              id="np1"
              className="cp-input"
              type="password"
              autoComplete="new-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              minLength={6}
              required
              disabled={submitting}
            />
          </div>
          <div className="cp-field">
            <label htmlFor="np2">Confirmar senha</label>
            <input
              id="np2"
              className="cp-input"
              type="password"
              autoComplete="new-password"
              value={senha2}
              onChange={(e) => setSenha2(e.target.value)}
              minLength={6}
              required
              disabled={submitting}
            />
          </div>
          {erro ? (
            <div className="cp-formSuccess" style={{ color: "#b91c1c", background: "#fef2f2" }}>
              {erro}
            </div>
          ) : null}
          <button className="cp-btn cp-btn--primary" type="submit" disabled={submitting}>
            {submitting ? "A guardar…" : "Guardar nova senha"}
          </button>
          <div className="cp-authLinks">
            <Link to="/login" className="cp-link">
              Voltar ao login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

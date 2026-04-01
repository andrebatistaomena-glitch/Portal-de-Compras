import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "@/services/auth/passwordResetApi";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [erro, setErro] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível enviar o pedido.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="cp-authPage">
      <div className="cp-authBackdrop" aria-hidden />
      <div className="cp-authCard cp-authCard--narrow">
        <div className="cp-authBrand">
          <div className="cp-authLogo">CP</div>
          <div>
            <h1 className="cp-authTitle">Recuperar acesso</h1>
            <p className="cp-authSubtitle">
              Enviaremos um link seguro para o e-mail cadastrado (válido por 1 hora).
            </p>
          </div>
        </div>

        <form className="cp-authForm" onSubmit={handleSubmit}>
          <div className="cp-field">
            <label htmlFor="emailRec">E-mail</label>
            <input
              id="emailRec"
              className="cp-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome.sobrenome@empresa.com.br"
              required
              disabled={submitting || sent}
            />
          </div>

          {erro ? (
            <div className="cp-formSuccess" style={{ color: "#b91c1c", background: "#fef2f2" }}>
              {erro}
            </div>
          ) : null}

          {sent ? (
            <div className="cp-formSuccess">
              Se o e-mail existir na base de utilizadores, receberá instruções em instantes. Verifique
              também a pasta de spam.
            </div>
          ) : null}

          <button className="cp-btn cp-btn--primary" type="submit" disabled={sent || submitting}>
            {sent ? "Pedido enviado" : submitting ? "A enviar…" : "Enviar instruções"}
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

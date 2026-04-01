import { useState } from "react";
import { login as apiLogin } from "../api";

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const res = await apiLogin(email, senha);
      setErro("");
      onLoginSuccess(res.user || null);
    } catch (err) {
      setErro(err.message || "Usuário ou senha inválidos.");
    }
  }

  return (
    <div className="loginPage">
      <div className="loginCard">
        <div className="loginBrand">
          <div className="loginLogoBox">CP</div>
          <div>
            <h1 className="loginTitle">Portal de Compras</h1>
            <p className="loginSubtitle">Acesse com seu usuário e senha</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="loginForm">
          <div className="loginField">
            <label>Usuário</label>
            <input
              className="loginInput"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu usuário"
            />
          </div>

          <div className="loginField">
            <label>Senha</label>
            <input
              className="loginInput"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite sua senha"
            />
          </div>

          {erro ? <div className="loginError">{erro}</div> : null}

          <button type="submit" className="loginButton">
            Entrar
          </button>
        </form>

        <div className="loginHint">
          <strong>Usuários de teste:</strong>
          <br />
          andre.omena@certacon.com.br / 123456
          <br />
          fabio.souza@certacon.com.br / 123456
          <br />
          joao / 123456
        </div>
      </div>
    </div>
  );
}
import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Brand } from "../../components";
import { request, TOKEN_KEY } from "../../services/api";

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (sessionStorage.getItem(TOKEN_KEY)) return <Navigate to="/admin/dashboard" replace />;

  const enter = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await request("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      if (data.accessToken == null || data.accessToken === "") throw new Error("O servidor não retornou o token de acesso.");
      sessionStorage.setItem(TOKEN_KEY, data.accessToken);
      sessionStorage.setItem("confortte-admin-session", "1");
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-wrap">
      <form className="admin-login" onSubmit={enter}>
        <Brand />
        <span className="eyebrow">ÁREA RESTRITA</span>
        <h1>Acesso administrativo</h1>
        <p>Entre com seu e-mail e senha de administrador.</p>
        <label className="field">
          <span>E-mail</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </label>
        <label className="field">
          <span>Senha</span>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && <div className="form-error">{error}</div>}
        <button className="button button-red full" disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}

export default AdminLogin;

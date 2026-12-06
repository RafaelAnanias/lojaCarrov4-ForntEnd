import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_USUARIO } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");

    try {
      const res = await fetch(`${API_USUARIO}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      const data = await res.json();

      if (res.ok) {
        login(data);
        navigate(data.cargo === "ADMIN" ? "/admin" : "/veiculos");
      } else {
        setErro(data.erro || "E-mail ou senha inválidos.");
      }
    } catch {
      setErro("Erro ao conectar com a API de Usuários (8081).");
    }
  }

  return (
    <div className="card auth-box">
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input type="email" placeholder="E-mail" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Senha" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        <button type="submit" className="btn-success">Entrar</button>
      </form>
      {erro && <p className="msg error">{erro}</p>}
      <p>Não tem conta? <Link to="/cadastro">Criar conta</Link></p>
    </div>
  );
}
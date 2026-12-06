import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_USUARIO } from "../services/api";

export default function Cadastro() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setMsg("");

    try {
      const res = await fetch(`${API_USUARIO}/auth/registrar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha }),
      });
      const data = await res.json();

      if (res.ok) {
        setMsg("Conta criada com sucesso! Redirecionando para o login...");
        setTimeout(() => navigate("/login"), 1500);
      } else {
        setErro(data.erro || "Erro ao criar conta.");
      }
    } catch {
      setErro("Erro ao conectar com a API de Usuários (8081).");
    }
  }

  return (
    <div className="card auth-box">
      <h2>Criar Conta (Cliente)</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Nome completo" required value={nome} onChange={(e) => setNome(e.target.value)} />
        <input type="email" placeholder="E-mail" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Senha (mín. 6 caracteres)" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        <button type="submit">Criar Conta</button>
      </form>
      {msg && <p className="msg success">{msg}</p>}
      {erro && <p className="msg error">{erro}</p>}
      <p>Já possui conta? <Link to="/login">Fazer login</Link></p>
    </div>
  );
}
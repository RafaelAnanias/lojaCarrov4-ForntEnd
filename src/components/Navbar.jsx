import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { usuario, isLogado, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);

  function handleLogout() {
    setMenuAberto(false);
    logout();
    navigate("/login");
  }

  function fecharMenu() {
    setMenuAberto(false);
  }

  return (
    <nav className="navbar">
      <div className="nav-header">
        <Link to="/" className="brand" onClick={fecharMenu}>
          Loja de Carros
        </Link>

        <button
          type="button"
          className="nav-toggle"
          onClick={() => setMenuAberto(!menuAberto)}
          aria-label="Abrir menu"
        >
          {menuAberto ? "✕" : "☰"}
        </button>
      </div>

      <div className={`nav-content ${menuAberto ? "open" : ""}`}>
        <div className="nav-links">
          <Link to="/veiculos" onClick={fecharMenu}>Veículos</Link>
          {isLogado && (
            <Link to="/agendamentos" onClick={fecharMenu}>Agendamentos</Link>
          )}
          {isAdmin && (
            <Link to="/admin" onClick={fecharMenu}>Painel Admin</Link>
          )}
        </div>

        <div className="nav-auth">
          {isLogado ? (
            <>
              <span className="nav-user">
                Olá, <strong>{usuario.nome}</strong> ({usuario.cargo})
              </span>
              <button onClick={handleLogout} className="btn-danger">Sair</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-link" onClick={fecharMenu}>
                Entrar
              </Link>
              <Link to="/cadastro" className="btn-link btn-success" onClick={fecharMenu}>
                Criar Conta
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
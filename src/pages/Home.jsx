import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { isLogado, isAdmin } = useAuth();

  return (
    <div className="card hero">
      <h1>Bem-vindo à Loja de Carros</h1>
      <p>
        Explore nosso catálogo completo de veículos, consulte detalhes técnicos
        e agende seu test drive de forma rápida e segura.
      </p>
      <div className="hero-actions">
        <Link to="/veiculos" className="btn-link">Ver Catálogo de Veículos</Link>
        {!isLogado && (
          <Link to="/cadastro" className="btn-link btn-success">Criar Conta Gratuita</Link>
        )}
        {isAdmin && (
          <Link to="/admin" className="btn-link btn-warn">Acessar Painel Admin</Link>
        )}
      </div>
    </div>
  );
}
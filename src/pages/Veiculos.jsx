import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_CARRO } from "../services/api";

export default function Veiculos() {
  const [carros, setCarros] = useState([]);
  const [filtros, setFiltros] = useState({
    marca: "", modelo: "", precoMin: "", precoMax: "", anoMin: "", anoMax: "",
  });

  async function listarCarros() {
    try {
      const res = await fetch(`${API_CARRO}/carro/listarCarros`);
      if (res.ok) setCarros(await res.json());
    } catch {
      console.error("Erro ao conectar na API de Carros (8080).");
    }
  }

  async function filtrarCarros(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(filtros).forEach(([k, v]) => {
      if (v) params.append(k, v);
    });
    const res = await fetch(`${API_CARRO}/carro/filtrar?${params.toString()}`);
    if (res.ok) setCarros(await res.json());
  }

  function limparFiltros() {
    setFiltros({ marca: "", modelo: "", precoMin: "", precoMax: "", anoMin: "", anoMax: "" });
    listarCarros();
  }

  useEffect(() => {
    listarCarros();
  }, []);

  return (
    <div className="card">
      <h2>Catálogo de Veículos</h2>

      <form onSubmit={filtrarCarros} className="filtros-grid">
        <input placeholder="Marca" value={filtros.marca} onChange={(e) => setFiltros({ ...filtros, marca: e.target.value })} />
        <input placeholder="Modelo" value={filtros.modelo} onChange={(e) => setFiltros({ ...filtros, modelo: e.target.value })} />
        <input type="number" placeholder="Preço Mín" value={filtros.precoMin} onChange={(e) => setFiltros({ ...filtros, precoMin: e.target.value })} />
        <input type="number" placeholder="Preço Máx" value={filtros.precoMax} onChange={(e) => setFiltros({ ...filtros, precoMax: e.target.value })} />
        <input type="number" placeholder="Ano Mín" value={filtros.anoMin} onChange={(e) => setFiltros({ ...filtros, anoMin: e.target.value })} />
        <input type="number" placeholder="Ano Máx" value={filtros.anoMax} onChange={(e) => setFiltros({ ...filtros, anoMax: e.target.value })} />
        <button type="submit">Filtrar</button>
        <button type="button" onClick={limparFiltros} className="btn-secondary">Limpar</button>
      </form>

      <div className="veiculos-grid">
        {carros.map((c) => (
          <div key={c.id} className="veiculo-card">
            <img src={`${API_CARRO}/img/${c.fotoPrincipal}`} alt={c.modelo} />
            <h3>{c.marca} {c.modelo}</h3>
            <p><strong>Ano:</strong> {c.anoFabricacao}/{c.anoModelo}</p>
            <p><strong>Preço:</strong> R$ {Number(c.preco).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
            <p><strong>Situação:</strong> {c.situacao}</p>
            <Link to={`/veiculos/${c.id}`} className="btn-link btn-info">Ver Detalhes</Link>
          </div>
        ))}
        {carros.length === 0 && <p>Nenhum veículo encontrado.</p>}
      </div>
    </div>
  );
}
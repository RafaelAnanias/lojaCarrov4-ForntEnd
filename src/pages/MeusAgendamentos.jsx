import { useEffect, useState } from "react";
import { API_CARRO, API_TESTDRIVE, authHeaders } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function MeusAgendamentos() {
  const { isAdmin } = useAuth();
  const [agendamentos, setAgendamentos] = useState([]);
  const [carros, setCarros] = useState([]);
  const [filtroData, setFiltroData] = useState("");
  const [filtroCarro, setFiltroCarro] = useState("");

  async function carregar(data = filtroData, idCarro = filtroCarro) {
    let url = isAdmin ? `${API_TESTDRIVE}/testdrive/todos` : `${API_TESTDRIVE}/testdrive/meus`;

    if (isAdmin) {
      const params = new URLSearchParams();
      if (data) params.append("data", data);
      if (idCarro) params.append("idCarro", idCarro);
      const query = params.toString();
      if (query) url += `?${query}`;
    }

    const res = await fetch(url, { headers: authHeaders(false) });
    if (res.ok) setAgendamentos(await res.json());
  }

  useEffect(() => {
    carregar("", "");
    if (isAdmin) {
      fetch(`${API_CARRO}/carro/listarCarros`)
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => setCarros(data));
    }
  }, [isAdmin]);

  function filtrar(e) {
    e.preventDefault();
    carregar(filtroData, filtroCarro);
  }

  function limparFiltros() {
    setFiltroData("");
    setFiltroCarro("");
    carregar("", "");
  }

  async function cancelar(id) {
    if (!window.confirm("Deseja cancelar este agendamento?")) return;
    const res = await fetch(`${API_TESTDRIVE}/testdrive/${id}`, {
      method: "DELETE",
      headers: authHeaders(false),
    });
    if (res.ok) {
      carregar();
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.erro || "Não foi possível cancelar.");
    }
  }

  async function marcarRealizado(id) {
    const res = await fetch(`${API_TESTDRIVE}/testdrive/${id}/situacao?situacao=REALIZADO`, {
      method: "PATCH",
      headers: authHeaders(false),
    });
    if (res.ok) {
      carregar();
    } else {
      alert("Erro ao atualizar situação.");
    }
  }

  function separarDataHora(dataAgendamento) {
    if (!dataAgendamento) return { data: "-", hora: "-" };
    const [data, hora] = dataAgendamento.replace("T", " ").split(" ");
    const dataFormatada = data ? data.split("-").reverse().join("/") : "-";
    return { data: dataFormatada, hora: hora || "-" };
  }

  return (
    <div className="card">
      <h2>{isAdmin ? "Gerenciamento de Agendamentos (Admin)" : "Meus Agendamentos"}</h2>

      {isAdmin && (
        <form onSubmit={filtrar} className="filtros-grid">
          <input
            type="date"
            value={filtroData}
            onChange={(e) => setFiltroData(e.target.value)}
          />
          <select value={filtroCarro} onChange={(e) => setFiltroCarro(e.target.value)}>
            <option value="">Todos os veículos</option>
            {carros.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.id} - {c.marca} {c.modelo}
              </option>
            ))}
          </select>
          <button type="submit">Filtrar</button>
          <button type="button" onClick={limparFiltros} className="btn-secondary">
            Limpar
          </button>
        </form>
      )}

      <table>
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Veículo</th>
            <th>Data</th>
            <th>Horário</th>
            <th>Situação</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {agendamentos.map((td) => {
            const { data, hora } = separarDataHora(td.dataAgendamento);
            const situacao = td.situacao || "CONFIRMADO";

            return (
              <tr key={td.id}>
                <td>{td.nomeCliente}</td>
                <td>{td.nomeVeiculo || `Veículo #${td.idCarro}`}</td>
                <td>{data}</td>
                <td>{hora}</td>
                <td><strong>{situacao}</strong></td>
                <td>
                  {situacao === "CONFIRMADO" && (
                    <>
                      {isAdmin && (
                        <button
                          onClick={() => marcarRealizado(td.id)}
                          className="btn-success"
                        >
                          Realizado
                        </button>
                      )}
                      <button
                        onClick={() => cancelar(td.id)}
                        className="btn-danger"
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
          {agendamentos.length === 0 && (
            <tr>
              <td colSpan="6">Nenhum agendamento encontrado.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
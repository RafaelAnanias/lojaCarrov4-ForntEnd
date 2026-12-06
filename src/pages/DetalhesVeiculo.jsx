import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { API_CARRO, API_TESTDRIVE, authHeaders } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function DetalhesVeiculo() {
  const { id } = useParams();
  const { usuario, isLogado } = useAuth();
  const [carro, setCarro] = useState(null);

  const hoje = new Date().toISOString().split("T")[0];
  const [dataEscolhida, setDataEscolhida] = useState(hoje);
  const [horarios, setHorarios] = useState([]);
  const [horarioSelecionado, setHorarioSelecionado] = useState("");
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    fetch(`${API_CARRO}/carro/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setCarro(data));
  }, [id]);

  async function carregarHorarios(data) {
    if (!isLogado || !data) return;
    setHorarioSelecionado("");
    try {
      const res = await fetch(
        `${API_TESTDRIVE}/testdrive/horarios-disponiveis?idCarro=${id}&data=${data}`,
        { headers: authHeaders(false) }
      );
      if (res.ok) {
        setHorarios(await res.json());
      }
    } catch {
      console.error("Erro ao carregar horários disponíveis.");
    }
  }

  useEffect(() => {
    carregarHorarios(dataEscolhida);
  }, [id, dataEscolhida, isLogado]);

  async function agendarTestDrive(e) {
    e.preventDefault();
    setMsg("");
    setErro("");

    if (!horarioSelecionado) {
      setErro("Selecione um horário disponível.");
      return;
    }

    const res = await fetch(`${API_TESTDRIVE}/testdrive/agendar`, {
      method: "POST",
      headers: authHeaders(true),
      body: JSON.stringify({
        idCarro: Number(id),
        nomeCliente: usuario.nome,
        dataAgendamento: `${dataEscolhida} ${horarioSelecionado}`,
      }),
    });

    if (res.ok) {
      setMsg(`Test Drive agendado para ${dataEscolhida} às ${horarioSelecionado}!`);
      carregarHorarios(dataEscolhida); // Atualiza a grade imediatamente
    } else {
      const data = await res.json().catch(() => ({}));
      setErro(data.erro || "Erro ao agendar Test Drive.");
    }
  }

  if (!carro) return <div className="card"><p>Carregando veículo...</p></div>;

  const disponivelParaAgendar = carro.situacao === "DISPONIVEL";

  return (
    <div className="card">
      <Link to="/veiculos" className="btn-link btn-secondary">← Voltar ao Catálogo</Link>
      <div className="detalhes-layout">
        <img src={`${API_CARRO}/img/${carro.fotoPrincipal}`} alt={carro.modelo} className="detalhes-img" />
        <div>
          <h2>{carro.marca} {carro.modelo}</h2>
          <p><strong>Ano:</strong> {carro.anoFabricacao}/{carro.anoModelo}</p>
          <p><strong>Cor:</strong> {carro.cor}</p>
          <p><strong>Quilometragem:</strong> {carro.quilometragem} km</p>
          <p><strong>Combustível:</strong> {carro.tipoCombustivel}</p>
          <p><strong>Transmissão:</strong> {carro.tipoTransmissao}</p>
          <p><strong>Preço:</strong> R$ {Number(carro.preco).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
          <p><strong>Situação:</strong> {carro.situacao}</p>
          <p><strong>Descrição:</strong> {carro.descricao || "Sem descrição"}</p>

          <hr />
          <h3>Agendar Test Drive (Duração: 30 min)</h3>

          {!disponivelParaAgendar ? (
            <p className="msg error">Este veículo não está disponível para test drive ({carro.situacao}).</p>
          ) : isLogado ? (
            <form onSubmit={agendarTestDrive}>
              <label><strong>Escolha a data:</strong></label><br />
              <input
                type="date"
                min={hoje}
                required
                value={dataEscolhida}
                onChange={(e) => setDataEscolhida(e.target.value)}
              />

              <p><strong>Horários disponíveis (08:00 às 18:00):</strong></p>
              <div className="horarios-grid">
                {horarios.map((h) => (
                  <button
                    key={h.horario}
                    type="button"
                    disabled={!h.disponivel}
                    onClick={() => setHorarioSelecionado(h.horario)}
                    className={`btn-horario ${horarioSelecionado === h.horario ? "selecionado" : ""}`}
                  >
                    {h.horario}
                  </button>
                ))}
              </div>

              <button type="submit" className="btn-warn" style={{ marginTop: "12px" }}>
                Confirmar Agendamento
              </button>
              {msg && <p className="msg success">{msg}</p>}
              {erro && <p className="msg error">{erro}</p>}
            </form>
          ) : (
            <p>
              <Link to="/login">Faça login</Link> para visualizar os horários e agendar um test drive.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
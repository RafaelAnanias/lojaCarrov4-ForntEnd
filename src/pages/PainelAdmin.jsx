import { useEffect, useState } from "react";
import {
  API_CARRO, API_USUARIO, API_ADM, API_CONTABILIDADE, API_VENDAS, authHeaders,
} from "../services/api";
import { useAuth } from "../context/AuthContext";

const formInicial = {
  id: "", marca: "", modelo: "", anoFabricacao: "", anoModelo: "",
  cor: "", quilometragem: "", tipoCombustivel: "FLEX",
  tipoTransmissao: "AUTOMATICO", preco: "", descricao: "",
};

export default function PainelAdmin() {
  const { usuario } = useAuth();
  const [form, setForm] = useState(formInicial);
  const [foto, setFoto] = useState(null);
  const [msgCarro, setMsgCarro] = useState("");
  const [carros, setCarros] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [logs, setLogs] = useState([]);
  const [resumoContabil, setResumoContabil] = useState("");
  const [venda, setVenda] = useState({ idCarro: "", valorVenda: "" });

  async function listarCarros() {
    const res = await fetch(`${API_CARRO}/carro/listarCarros`);
    if (res.ok) setCarros(await res.json());
  }

  useEffect(() => {
    listarCarros();
  }, []);

  async function salvarCarro(e) {
    e.preventDefault();
    const carroObj = {
      marca: form.marca,
      modelo: form.modelo,
      anoFabricacao: Number(form.anoFabricacao),
      anoModelo: Number(form.anoModelo),
      cor: form.cor,
      quilometragem: Number(form.quilometragem),
      tipoCombustivel: form.tipoCombustivel,
      tipoTransmissao: form.tipoTransmissao,
      preco: Number(form.preco),
      descricao: form.descricao,
    };

    const formData = new FormData();
    formData.append("carro", JSON.stringify(carroObj));
    if (foto) formData.append("foto", foto);

    const url = form.id
      ? `${API_CARRO}/carro/${form.id}?usuarioId=${usuario.id}`
      : `${API_CARRO}/carro/salvar?usuarioId=${usuario.id}`;

    const res = await fetch(url, {
      method: form.id ? "PUT" : "POST",
      headers: authHeaders(false),
      body: formData,
    });

    if (res.ok) {
      setMsgCarro(form.id ? "Veículo atualizado!" : "Veículo cadastrado!");
      setForm(formInicial);
      setFoto(null);
      listarCarros();
    } else {
      const err = await res.json().catch(() => ({}));
      setMsgCarro(err.erro || "Erro ao salvar veículo.");
    }
  }

  function editarCarro(c) {
    setForm({
      id: c.id, marca: c.marca, modelo: c.modelo,
      anoFabricacao: c.anoFabricacao, anoModelo: c.anoModelo,
      cor: c.cor, quilometragem: c.quilometragem,
      tipoCombustivel: c.tipoCombustivel, tipoTransmissao: c.tipoTransmissao,
      preco: c.preco, descricao: c.descricao || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function alterarSituacao(id, situacao) {
    await fetch(`${API_CARRO}/carro/${id}/situacao?usuarioId=${usuario.id}&situacao=${situacao}`, {
      method: "PATCH",
      headers: authHeaders(false),
    });
    listarCarros();
  }

  async function desativarCarro(id) {
    if (!window.confirm("Desativar este veículo?")) return;
    await fetch(`${API_CARRO}/carro/${id}?usuarioId=${usuario.id}`, {
      method: "DELETE",
      headers: authHeaders(false),
    });
    listarCarros();
  }

  async function listarUsuarios() {
    const res = await fetch(`${API_USUARIO}/usuario/listar`, { headers: authHeaders(false) });
    if (res.ok) setUsuarios(await res.json());
  }

  async function consultarLogs() {
    const res = await fetch(`${API_ADM}/adm/logs/${usuario.cargo}`, { headers: authHeaders(false) });
    if (res.ok) setLogs(await res.json());
  }

  async function realizarVenda(e) {
    e.preventDefault();
    const res = await fetch(`${API_VENDAS}/vendas/realizar`, {
      method: "POST",
      headers: authHeaders(true),
      body: JSON.stringify({ idCarro: venda.idCarro, idUsuario: usuario.id, valorVenda: venda.valorVenda }),
    });
    alert(res.ok ? "Venda registrada!" : "Erro ao registrar venda.");
  }

  async function gerarResumo() {
    const res = await fetch(`${API_CONTABILIDADE}/contabilidade/resumo`, { headers: authHeaders(false) });
    setResumoContabil(res.ok ? await res.text() : "Erro ao gerar resumo.");
  }

  return (
    <div>
      <div className="card">
        <h2>{form.id ? `Editando Veículo ID ${form.id}` : "Cadastrar Veículo"}</h2>
        <form onSubmit={salvarCarro} className="form-grid">
          <input placeholder="Marca" required value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} />
          <input placeholder="Modelo" required value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} />
          <input type="number" placeholder="Ano Fab." required value={form.anoFabricacao} onChange={(e) => setForm({ ...form, anoFabricacao: e.target.value })} />
          <input type="number" placeholder="Ano Mod." required value={form.anoModelo} onChange={(e) => setForm({ ...form, anoModelo: e.target.value })} />
          <input placeholder="Cor" required value={form.cor} onChange={(e) => setForm({ ...form, cor: e.target.value })} />
          <input type="number" placeholder="KM" required value={form.quilometragem} onChange={(e) => setForm({ ...form, quilometragem: e.target.value })} />
          <select value={form.tipoCombustivel} onChange={(e) => setForm({ ...form, tipoCombustivel: e.target.value })}>
            <option value="FLEX">FLEX</option>
            <option value="GASOLINA">GASOLINA</option>
            <option value="ETANOL">ETANOL</option>
            <option value="DIESEL">DIESEL</option>
            <option value="ELETRICO">ELÉTRICO</option>
            <option value="HIBRIDO">HÍBRIDO</option>
          </select>
          <select value={form.tipoTransmissao} onChange={(e) => setForm({ ...form, tipoTransmissao: e.target.value })}>
            <option value="AUTOMATICO">AUTOMÁTICO</option>
            <option value="MANUAL">MANUAL</option>
            <option value="CVT">CVT</option>
          </select>
          <input type="number" step="0.01" placeholder="Preço (R$)" required value={form.preco} onChange={(e) => setForm({ ...form, preco: e.target.value })} />
          <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setFoto(e.target.files[0])} />
          <textarea placeholder="Descrição" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
          <div className="form-actions">
            <button type="submit" className="btn-success">{form.id ? "Atualizar" : "Salvar"}</button>
            {form.id && <button type="button" onClick={() => setForm(formInicial)} className="btn-secondary">Cancelar</button>}
          </div>
        </form>
        {msgCarro && <p className="msg">{msgCarro}</p>}

        <div className="table-responsive">
          <table>
            <thead>
              <tr><th>Foto</th><th>ID</th><th>Veículo</th><th>Preço</th><th>Situação</th><th>Ações</th></tr>
            </thead>
            <tbody>
              {carros.map((c) => (
                <tr key={c.id}>
                  <td><img className="thumb" src={`${API_CARRO}/img/${c.fotoPrincipal}`} alt={c.modelo} /></td>
                  <td>{c.id}</td>
                  <td>{c.marca} {c.modelo}</td>
                  <td>R$ {Number(c.preco).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                  <td>{c.situacao}</td>
                  <td className="table-actions">
                    <button onClick={() => editarCarro(c)} className="btn-warn">Editar</button>
                    <button onClick={() => alterarSituacao(c.id, "VENDIDO")} className="btn-success">Vendido</button>
                    <button onClick={() => desativarCarro(c.id)} className="btn-danger">Desativar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2>Clientes e Usuários</h2>
        <button onClick={listarUsuarios} className="btn-info">Carregar Usuários</button>
        {usuarios.length > 0 && (
          <div className="table-responsive">
            <table>
              <thead><tr><th>ID</th><th>Nome</th><th>E-mail</th><th>Perfil</th></tr></thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}><td>{u.id}</td><td>{u.nome}</td><td>{u.email}</td><td>{u.cargo}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Vendas e Contabilidade</h2>
        <form onSubmit={realizarVenda} className="form-grid">
          <input type="number" placeholder="ID Carro" required value={venda.idCarro} onChange={(e) => setVenda({ ...venda, idCarro: e.target.value })} />
          <input type="number" step="0.01" placeholder="Valor Venda" required value={venda.valorVenda} onChange={(e) => setVenda({ ...venda, valorVenda: e.target.value })} />
          <button type="submit" className="btn-success">Registrar Venda</button>
        </form>
        <hr />
        <button onClick={gerarResumo} className="btn-info">Gerar Resumo Contábil</button>
        {resumoContabil && <p className="msg">{resumoContabil}</p>}
      </div>

      <div className="card">
        <h2>Logs do Sistema (ADM)</h2>
        <button onClick={consultarLogs} className="btn-danger">Consultar Logs</button>
        {logs.length > 0 && (
          <div className="table-responsive">
            <table>
              <thead><tr><th>Quem fez</th><th>Ação</th><th>Afetado</th><th>Resultado</th><th>Data</th></tr></thead>
              <tbody>
                {logs.map((l, i) => (
                  <tr key={i}>
                    <td>{l.quemFez} ({l.cargo})</td><td>{l.acao}</td><td>{l.afetado}</td><td>{l.resultado}</td>
                    <td>{new Date(l.dataHora).toLocaleString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
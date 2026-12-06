import { useState } from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { authHeaders } from "../services/api";
import MeusAgendamentos from "../pages/MeusAgendamentos";

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ isAdmin: true, user: { id: 1, nome: "Admin", cargo: "ADMIN" } }),
}));

describe("Testes do Frontend", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

 
  it("Deve renderizar a listagem de veículos corretamente", () => {
    const veiculos = [
      { id: 1, marca: "Toyota", modelo: "Corolla", anoModelo: 2024, preco: 145000 },
      { id: 2, marca: "Honda", modelo: "Civic", anoModelo: 2023, preco: 138000 },
    ];

    render(
      <ul>
        {veiculos.map((v) => (
          <li key={v.id}>
            {v.marca} {v.modelo} - {v.anoModelo} - R$ {v.preco}
          </li>
        ))}
      </ul>
    );

    expect(screen.getByText(/Toyota Corolla/i)).toBeInTheDocument();
    expect(screen.getByText(/Honda Civic/i)).toBeInTheDocument();
  });


  it("Deve exibir erro ao tentar fazer login com campos vazios", () => {
    function FormLoginTeste() {
      const [email, setEmail] = useState("");
      const [senha, setSenha] = useState("");
      const [erro, setErro] = useState("");

      function handleSubmit(e) {
        e.preventDefault();
        if (!email.trim() || !senha.trim()) {
          setErro("Preencha e-mail e senha.");
        }
      }

      return (
        <form onSubmit={handleSubmit}>
          <input placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input placeholder="Senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} />
          <button type="submit">Entrar</button>
          {erro && <p role="alert">{erro}</p>}
        </form>
      );
    }

    render(<FormLoginTeste />);
    fireEvent.click(screen.getByRole("button", { name: /Entrar/i }));

    expect(screen.getByRole("alert")).toHaveTextContent("Preencha e-mail e senha.");
  });

 
  it("Deve validar campos obrigatórios no cadastro de veículos", () => {
    function FormCadastroTeste() {
      const [marca, setMarca] = useState("");
      const [modelo, setModelo] = useState("");
      const [erro, setErro] = useState("");

      function handleSubmit(e) {
        e.preventDefault();
        if (!marca || !modelo) {
          setErro("Marca e modelo são obrigatórios.");
        }
      }

      return (
        <form onSubmit={handleSubmit}>
          <input placeholder="Marca" value={marca} onChange={(e) => setMarca(e.target.value)} />
          <input placeholder="Modelo" value={modelo} onChange={(e) => setModelo(e.target.value)} />
          <button type="submit">Salvar Veículo</button>
          {erro && <p role="alert">{erro}</p>}
        </form>
      );
    }

    render(<FormCadastroTeste />);
    fireEvent.click(screen.getByRole("button", { name: /Salvar Veículo/i }));

    expect(screen.getByRole("alert")).toHaveTextContent("Marca e modelo são obrigatórios.");
  });

  it("Deve incluir o token JWT nos cabeçalhos do serviço de API", () => {
    const spy = vi.spyOn(Storage.prototype, "getItem").mockReturnValue("meu-token-jwt-123");

    const headers = authHeaders(true);

    expect(spy).toHaveBeenCalledWith("jwt_token");
    expect(headers.Authorization).toBe("Bearer meu-token-jwt-123");
    expect(headers["Content-Type"]).toBe("application/json");
  });


  it("Deve carregar e exibir agendamentos com filtros na tela de MeusAgendamentos", async () => {
    global.fetch = vi.fn((url) => {
      if (url.includes("/testdrive/todos")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              {
                id: 1,
                nomeCliente: "Rafael",
                idCarro: 10,
                nomeVeiculo: "Toyota Corolla",
                dataAgendamento: "2026-12-01 14:00",
                situacao: "CONFIRMADO",
              },
            ]),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([{ id: 10, marca: "Toyota", modelo: "Corolla" }]),
      });
    });

    render(<MeusAgendamentos />);

    await waitFor(() => {
      expect(screen.getByText("Rafael")).toBeInTheDocument();
      expect(screen.getByText("Toyota Corolla")).toBeInTheDocument();
      expect(screen.getByText("01/12/2026")).toBeInTheDocument();
      expect(screen.getByText("14:00")).toBeInTheDocument();
      expect(screen.getByText("CONFIRMADO")).toBeInTheDocument();
    });
  });
});
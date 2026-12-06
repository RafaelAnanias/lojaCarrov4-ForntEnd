import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import RotaProtegida from "./components/RotaProtegida";

import Home from "./pages/Home";
import Veiculos from "./pages/Veiculos";
import DetalhesVeiculo from "./pages/DetalhesVeiculo";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import MeusAgendamentos from "./pages/MeusAgendamentos";
import PainelAdmin from "./pages/PainelAdmin";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/veiculos" element={<Veiculos />} />
            <Route path="/veiculos/:id" element={<DetalhesVeiculo />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />

            {/* Rotas protegidas */}
            <Route
              path="/agendamentos"
              element={
                <RotaProtegida>
                  <MeusAgendamentos />
                </RotaProtegida>
              }
            />
            <Route
              path="/admin"
              element={
                <RotaProtegida apenasAdmin={true}>
                  <PainelAdmin />
                </RotaProtegida>
              }
            />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
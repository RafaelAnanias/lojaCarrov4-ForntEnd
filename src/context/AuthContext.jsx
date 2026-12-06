import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem("usuario_logado");
    return salvo ? JSON.parse(salvo) : null;
  });

  function login(dados) {
    localStorage.setItem("jwt_token", dados.token);
    const userObj = {
      id: dados.id,
      nome: dados.nome,
      email: dados.email,
      cargo: dados.cargo,
    };
    localStorage.setItem("usuario_logado", JSON.stringify(userObj));
    setUsuario(userObj);
  }

  function logout() {
    localStorage.removeItem("jwt_token");
    localStorage.removeItem("usuario_logado");
    setUsuario(null);
  }

  const isAdmin = usuario?.cargo === "ADMIN";
  const isLogado = Boolean(usuario && localStorage.getItem("jwt_token"));

  return (
    <AuthContext.Provider value={{ usuario, isAdmin, isLogado, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
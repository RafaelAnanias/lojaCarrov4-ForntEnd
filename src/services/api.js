const HOST =
  import.meta.env.VITE_API_HOST ||
  (typeof window !== "undefined" ? window.location.hostname : "localhost");

export const API_CARRO = import.meta.env.VITE_API_CARRO || `http://${HOST}:8080`;
export const API_USUARIO = import.meta.env.VITE_API_USUARIO || `http://${HOST}:8081`;
export const API_ADM = import.meta.env.VITE_API_ADM || `http://${HOST}:8082`;
export const API_CONTABILIDADE = import.meta.env.VITE_API_CONTABILIDADE || `http://${HOST}:8083`;
export const API_TESTDRIVE = import.meta.env.VITE_API_TESTDRIVE || `http://${HOST}:8084`;
export const API_VENDAS = import.meta.env.VITE_API_VENDAS || `http://${HOST}:8085`;

export function authHeaders(isJson = true) {
  const headers = {};
  const token = localStorage.getItem("jwt_token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (isJson) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}
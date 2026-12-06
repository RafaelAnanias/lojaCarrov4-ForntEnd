import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RotaProtegida({ children, apenasAdmin = false }) {
  const { isLogado, isAdmin } = useAuth();

  if (!isLogado) {
    return <Navigate to="/login" replace />;
  }

  if (apenasAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
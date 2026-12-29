import { faltaProvincia } from "@civitas/shared";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../../store/hooks";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const status = useAppSelector((s) => s.auth.status);
  const perfil = useAppSelector((s) => s.auth.perfil);
  const { pathname, search } = useLocation();

  if (status === "cargando") return <p className="pagina-cargando">Cargando…</p>;
  if (status === "anonimo") return <Navigate to="/login" replace state={{ desde: pathname + search }} />;
  if (status === "sin-conexion") {
    return (
      <div className="tarjeta tarjeta--angosta" role="alert">
        <p>No pudimos cargar tu perfil. Revisá tu conexión y volvé a intentar.</p>
        <button className="boton boton--primario" onClick={() => window.location.reload()}>
          Reintentar
        </button>
      </div>
    );
  }
  if (status === "sin-verificar") return <Navigate to="/verificar-email" replace />;
  if (status === "sin-perfil") return <Navigate to="/completar-perfil" replace />;
  if (perfil && faltaProvincia(perfil) && pathname !== "/perfil") {
    return <Navigate to="/perfil" replace state={{ desde: pathname + search }} />;
  }
  return <>{children}</>;
}

import { useQuery } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { Cronologia } from "../components/Cronologia";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";

export function EleccionesPage() {
  const { data: elecciones } = useQuery({ queryKey: ["elecciones"], queryFn: () => apiClient.listarElecciones() });
  const { data: portada } = useQuery({
    queryKey: ["portada"],
    queryFn: () => apiClient.obtenerPortada(),
    throwOnError: false,
  });
  return (
    <div>
      <H1>Elecciones desde 1983</H1>
      <Cronologia elecciones={elecciones} portada={portada} />
    </div>
  );
}

export function TestDeAfinidadPage() {
  const { data: elecciones } = useQuery({ queryKey: ["elecciones"], queryFn: () => apiClient.listarElecciones() });
  if (!elecciones) return <p className="pagina-cargando">Cargando…</p>;
  const [ultima] = elecciones
    .filter((e) => e.conPropuestas && e.tipo === "PRESIDENCIAL")
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  return <Navigate to={ultima ? `/elecciones/${ultima.id}/afinidad` : "/elecciones"} replace />;
}

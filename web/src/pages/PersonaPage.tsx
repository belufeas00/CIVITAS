import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { H1 } from "../components/H1";
import { Historial } from "../components/Historial";
import { apiClient } from "../lib/apiClient";

export function PersonaPage() {
  const { id } = useParams<{ id: string }>();
  const { data: persona } = useQuery({
    queryKey: ["persona", id],
    queryFn: () => apiClient.obtenerPersona(id!),
    enabled: !!id,
  });
  if (!persona) return <p className="pagina-cargando">Cargando…</p>;
  return (
    <div>
      <p>
        <Link to="/politicos">← Buscar otra persona</Link>
      </p>
      <H1>{persona.nombre}</H1>
      <Historial {...persona} />
    </div>
  );
}

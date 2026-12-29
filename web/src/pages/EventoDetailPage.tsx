import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { H1 } from "../components/H1";
import { ListaActividades } from "../components/ListaActividades";
import { apiClient } from "../lib/apiClient";

export function EventoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: evento } = useQuery({
    queryKey: ["actividad", id],
    queryFn: () => apiClient.obtenerActividad(id!),
    enabled: !!id,
  });
  if (!evento) return <p className="pagina-cargando">Cargando…</p>;
  return (
    <div>
      <p>
        <Link to="/agenda">← Agenda</Link>
      </p>
      <H1>{evento.titulo}</H1>
      <ListaActividades actividades={[evento]} vacio="" sinTitulo />
    </div>
  );
}

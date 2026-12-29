import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import type { Camara } from "@civitas/shared";
import { apiClient } from "../lib/apiClient";
import { VotacionInfo } from "../components/VotacionInfo";

export function VotacionDetailPage() {
  const { camara, actaId } = useParams<{ camara: Camara; actaId: string }>();

  const { data: votacion, isLoading } = useQuery({
    queryKey: ["votacion", camara, actaId],
    queryFn: () => apiClient.obtenerVotacion(camara!, actaId!),
    enabled: !!camara && !!actaId,
  });

  if (isLoading || !votacion) return <p className="pagina-cargando">Cargando…</p>;

  return <VotacionInfo votacion={votacion} />;
}

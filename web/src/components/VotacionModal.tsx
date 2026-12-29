import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import type { Camara } from "@civitas/shared";
import { apiClient } from "../lib/apiClient";
import { VotacionInfo } from "./VotacionInfo";

interface Props {
  camara: Camara;
  actaId: string;
  onClose: () => void;
}

export function VotacionModal({ camara, actaId, onClose }: Props) {
  const { data: votacion, isLoading } = useQuery({
    queryKey: ["votacion", camara, actaId],
    queryFn: () => apiClient.obtenerVotacion(camara, actaId),
  });

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-contenido" onClick={(e) => e.stopPropagation()}>
        <button className="modal-cerrar" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>
        {isLoading || !votacion ? (
          <p className="pagina-cargando">Cargando…</p>
        ) : (
          <>
            <VotacionInfo votacion={votacion} dentroDe="modal" />
            <Link to={`/legislatura/votaciones/${camara}/${actaId}`}>Abrir esta votación en su página →</Link>
          </>
        )}
      </div>
    </div>
  );
}

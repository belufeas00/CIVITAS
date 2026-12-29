import type { ItemActividadLegislativa } from "@civitas/shared";
import { Link } from "react-router-dom";
import { ETIQUETA_ESTADO_ACTIVIDAD } from "../lib/actividad";

export function ResultadoLegislativo({ item }: { item: ItemActividadLegislativa }) {
  return (
    <Link to={`/legislativo/${item.tipo === "LEY" ? "leyes" : "proyectos"}/${item.id}`} className="fila-voto">
      <span className="fila-voto__contenido">
        <span className="linea-meta">
          <span className={`badge-estado badge-estado--${item.estado.toLowerCase()}`}>
            {ETIQUETA_ESTADO_ACTIVIDAD[item.estado]}
          </span>
          {item.fecha ? new Date(item.fecha).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "Sin fecha"}
        </span>
        <strong>{item.titulo}</strong>
        {item.resumen && <span>{item.resumen}</span>}
        <span className="texto-secundario">
          {[
            item.numeroLey && `Ley ${item.numeroLey}`,
            item.expediente && `Expediente ${item.expediente}`,
            item.votacion &&
              `Senado: ${item.votacion.votosAfirmativos} a favor, ${item.votacion.votosNegativos} en contra`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
    </Link>
  );
}

import { AVISO_VOTACION_SIN_CONFIRMAR, type LeyResumen } from "@civitas/shared";
import { Link } from "react-router-dom";

export function DeQueTrata({ leyes }: { leyes: LeyResumen[] }) {
  if (leyes.length === 0) return null;
  return (
    <div>
      <h2>De qué trata</h2>
      <div className="lista-propuestas">
        {leyes.map((l) => (
          <article key={l.id} className="tarjeta">
            <h3>
              <Link to={`/legislativo/leyes/${l.id}`}>{l.titulo}</Link>
            </h3>
            {l.resumen && <p>{l.resumen}</p>}
            <p className="texto-secundario">
              Ley {l.numeroNorma}
              {l.fechaSancion
                ? ` · Sancionada el ${new Date(l.fechaSancion).toLocaleDateString("es-AR", { timeZone: "UTC" })}`
                : ""}
            </p>
            {!l.votacionConfirmada && <p className="aviso-sin-confirmar">{AVISO_VOTACION_SIN_CONFIRMAR}</p>}
            {l.textoResumido && <p>{l.textoResumido}</p>}
            {l.observaciones && <p className="texto-secundario">{l.observaciones}</p>}
            {(l.textoActualizadoUrl ?? l.textoOriginalUrl) && (
              <a
                href={l.textoActualizadoUrl ?? l.textoOriginalUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="link-fuente"
              >
                Ver texto completo ↗
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

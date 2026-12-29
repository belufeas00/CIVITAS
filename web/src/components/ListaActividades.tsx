import { Link } from "react-router-dom";
import {
  type ActividadPolitica,
  formatearFechaActividad,
  nombreLegible,
  type TipoActividadPolitica,
} from "@civitas/shared";

export const ETIQUETA_TIPO_ACTIVIDAD: Record<TipoActividadPolitica, string> = {
  SESION_LEGISLATIVA: "Sesión legislativa",
  REUNION_COMISION: "Reunión de comisión",
  ACTO_DE_GOBIERNO: "Acto de gobierno",
  AGENDA_OFICIAL: "Agenda oficial",
  CAMPANIA: "Campaña",
  DECLARACION_PUBLICA: "Declaración pública",
  AUDIENCIA_GESTION_INTERESES: "Audiencia (gestión de intereses)",
  DEBATE: "Debate",
  OTRO: "Otra",
};

export function ListaActividades({
  actividades,
  vacio,
  sinTitulo,
}: {
  actividades: ActividadPolitica[];
  vacio: string;
  sinTitulo?: boolean;
}) {
  if (actividades.length === 0) return <p className="texto-secundario">{vacio}</p>;
  return (
    <ul className="historial-votos">
      {actividades.map((a) => (
        <li key={a.id} className="fila-voto">
          <span className="fila-voto__contenido">
            <span className="linea-meta">
              <span className="badge-actividad">{ETIQUETA_TIPO_ACTIVIDAD[a.tipo]}</span>
              {formatearFechaActividad(a)}
            </span>
            {!sinTitulo && (
              <strong>
                <Link to={`/agenda/${a.id}`}>{a.titulo}</Link>
              </strong>
            )}
            <span className="texto-secundario">
              {a.lugar}
              {a.eleccion && (
                <>
                  {a.lugar && " · "}
                  <Link to={`/elecciones/${a.eleccion.id}`}>{a.eleccion.nombre}</Link>
                </>
              )}
              {a.organismo && (
                <>
                  {(a.lugar || a.eleccion) && " · "}
                  <Link to={`/estado/organismos/${a.organismo.id}`}>{a.organismo.nombre}</Link>
                </>
              )}
            </span>
            {a.descripcion && <span>{a.descripcion}</span>}
            {a.participantes.length > 0 && (
              <span className="texto-secundario">
                Participantes:{" "}
                {a.participantes.map((p, i) => (
                  <span key={p.personaNombre}>
                    {i > 0 && ", "}
                    {p.legisladorId ? (
                      <Link to={`/legislatura/legisladores/${p.legisladorId}`}>{nombreLegible(p.personaNombre)}</Link>
                    ) : p.candidatoId ? (
                      <Link to={`/candidatos/${p.candidatoId}`}>{nombreLegible(p.personaNombre)}</Link>
                    ) : (
                      nombreLegible(p.personaNombre)
                    )}
                    {p.rol && ` (${p.rol})`}
                  </span>
                ))}
              </span>
            )}
            <span className="texto-secundario">
              Fuente: {a.fuenteDescripcion}
              {a.fuenteUrl && (
                <>
                  {" · "}
                  <a href={a.fuenteUrl} target="_blank" rel="noopener noreferrer" className="link-fuente">
                    Ver ↗
                  </a>
                </>
              )}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

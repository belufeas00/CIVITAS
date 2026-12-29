import { AVISO_VOTACION_SIN_CONFIRMAR, type Camara } from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { H1 } from "../components/H1";
import { VotacionInfo } from "../components/VotacionInfo";
import { ETIQUETA_ESTADO_ACTIVIDAD } from "../lib/actividad";
import { apiClient } from "../lib/apiClient";

const NOMBRE_CAMARA: Record<Camara, string> = { DIPUTADOS: "Diputados", SENADO: "Senado" };
const fecha = (iso: string) => new Date(iso).toLocaleDateString("es-AR", { timeZone: "UTC" });

const Volver = () => (
  <p>
    <Link to="/legislativo">← Leyes y proyectos</Link>
  </p>
);

export function LeyPage() {
  const { id } = useParams<{ id: string }>();
  const { data: ley } = useQuery({ queryKey: ["ley", id], queryFn: () => apiClient.obtenerLey(id!), enabled: !!id });
  if (!ley) return <p className="pagina-cargando">Cargando…</p>;
  const textoUrl = ley.textoActualizadoUrl ?? ley.textoOriginalUrl;
  return (
    <div>
      <Volver />
      <span className="badge-estado badge-estado--sancionada">Ley {ley.numeroNorma}</span>
      <H1>{ley.titulo}</H1>
      {ley.resumen && <p>{ley.resumen}</p>}
      <p className="texto-secundario">
        {ley.fechaSancion ? `Sancionada el ${fecha(ley.fechaSancion)}` : "Sin fecha de sanción"}
        {ley.expedienteSenado ? ` · Expediente ${ley.expedienteSenado}` : ""}
        {ley.organismoOrigen ? ` · ${ley.organismoOrigen}` : ""}
      </p>
      {textoUrl && (
        <p>
          <a href={textoUrl} target="_blank" rel="noopener noreferrer" className="link-fuente">
            {textoUrl.includes("senado.gob.ar") ? "Ver su recorrido en el Senado ↗" : "Ver texto completo en Infoleg ↗"}
          </a>
        </p>
      )}
      {(ley.textoResumido ?? ley.extractoSenado) && (
        <>
          <h2>Resumen oficial</h2>
          <p>{ley.textoResumido ?? ley.extractoSenado}</p>
        </>
      )}
      <h2>Quién votó</h2>
      {ley.votacionSenado ? (
        <>
          {!ley.votacionConfirmada && <p className="aviso-sin-confirmar">{AVISO_VOTACION_SIN_CONFIRMAR}</p>}
          <VotacionInfo votacion={ley.votacionSenado} dentroDe="ley" />
        </>
      ) : (
        <p className="texto-secundario">
          No tenemos el detalle de quién votó esta ley. Lo mostramos desde 2005, cuando el Senado publicó una votación
          que trata sobre ella.
        </p>
      )}
    </div>
  );
}

export function ProyectoPage() {
  const { id } = useParams<{ id: string }>();
  const { data: p } = useQuery({
    queryKey: ["proyecto-legislativo", id],
    queryFn: () => apiClient.obtenerProyectoLegislativo(id!),
    enabled: !!id,
  });
  if (!p) return <p className="pagina-cargando">Cargando…</p>;
  return (
    <div>
      <Volver />
      <span className={`badge-estado badge-estado--${p.estado.toLowerCase()}`}>
        {ETIQUETA_ESTADO_ACTIVIDAD[p.estado === "SANCIONADO" ? "SANCIONADA" : p.estado]}
      </span>
      <H1>{p.titulo}</H1>
      <p className="texto-secundario">
        Expediente {p.expediente} · Cámara de origen: {NOMBRE_CAMARA[p.camaraOrigen]}
        {p.tipo ? ` · ${p.tipo}` : ""}
      </p>
      {p.extracto && p.extracto !== p.titulo && <p>{p.extracto}</p>}
      <h2>Trámite</h2>
      <ol className="historial-votos">
        {p.eventos.map((e) => (
          <li key={`${e.camara}-${e.fecha}`} className="fila-voto">
            <span className="fila-voto__contenido">
              <strong>
                {fecha(e.fecha)} · {NOMBRE_CAMARA[e.camara]}: {e.resultado}
              </strong>
              {(e.comentario || e.nota) && (
                <span className="texto-secundario">{[e.comentario, e.nota].filter(Boolean).join(" · ")}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

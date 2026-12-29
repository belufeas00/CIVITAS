import { buscarFicha, cuantoFalta, diasHasta, fechaLarga, type Noticia, type Portada } from "@civitas/shared";
import { useState, type MouseEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GuiaModal } from "./GuiaModal";
import { Icono } from "./Icono";
import { ImagenNoticia } from "./ImagenNoticia";

function EnlaceGuia({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const navigate = useNavigate();
  const abrir = (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate("/", { state: { guia: id }, preventScrollReset: true });
  };
  return (
    <Link to={`/guia/${id}`} className={className} onClick={abrir} aria-haspopup="dialog">
      {children}
    </Link>
  );
}

const NOTICIAS_A_LA_VISTA = 3;

function Noticias({ noticias }: { noticias: Noticia[] }) {
  const [todas, setTodas] = useState(false);
  if (noticias.length === 0) return null;
  return (
    <section className="noticias">
      <h2>Noticias</h2>
      <ul>
        {(todas ? noticias : noticias.slice(0, NOTICIAS_A_LA_VISTA)).map((n) => (
          <li key={n.id}>
            <EnlaceGuia id={n.id}>
              {n.imagen && <ImagenNoticia src={n.imagen} />}
              <span className="noticia__texto">
                <span className="novedad__etiqueta">{fechaLarga(n.publicada)}</span>
                <strong>{n.titulo}</strong>
                <span>{n.resumen}</span>
              </span>
            </EnlaceGuia>
          </li>
        ))}
      </ul>
      {!todas && noticias.length > NOTICIAS_A_LA_VISTA && (
        <button type="button" className="boton" onClick={() => setTodas(true)}>
          Ver las {noticias.length} noticias
        </button>
      )}
    </section>
  );
}

export function PortadaInicio({ portada }: { portada: Portada }) {
  const [principal, ...resto] = portada.novedades;
  const navigate = useNavigate();
  const abierta = (useLocation().state as { guia?: string } | null)?.guia;
  const ficha = buscarFicha(portada, abierta);

  return (
    <>
      {principal && (
        <section className="lo-que-viene">
          <h1>Lo que viene</h1>
          <div className="novedades">
            <EnlaceGuia id={principal.id} className="novedad-principal">
              <span className="novedad__etiqueta">{principal.etiqueta}</span>
              <strong className="novedad-principal__titulo">{principal.titulo}</strong>
              {principal.fecha && (
                <span className="novedad-principal__cuenta">
                  {diasHasta(principal.fecha) > 1 ? (
                    <>
                      <b>{diasHasta(principal.fecha)}</b> días
                    </>
                  ) : (
                    <b>{cuantoFalta(principal.fecha)}</b>
                  )}
                </span>
              )}
              <span>{principal.fecha ? fechaLarga(principal.fecha) : principal.resumen}</span>
              <span className="novedad-principal__mas">Ver más</span>
            </EnlaceGuia>
            <ul className="novedades__resto">
              {resto.map((n) => (
                <li key={n.id}>
                  <EnlaceGuia id={n.id} className="novedad">
                    <Icono nombre={n.icono} tamano={22} />
                    <span className="novedad__texto">
                      <span className="novedad__etiqueta">{n.etiqueta}</span>
                      <strong>{n.titulo}</strong>
                      <span>{n.fecha ? `${fechaLarga(n.fecha)} · ${cuantoFalta(n.fecha)}` : n.resumen}</span>
                    </span>
                  </EnlaceGuia>
                </li>
              ))}
            </ul>
          </div>
          <p className="lo-que-viene__pie">
            Fechas revisadas en páginas oficiales el {new Date(`${portada.revisado}T12:00`).toLocaleDateString("es-AR")}
            .
          </p>
        </section>
      )}

      <Noticias noticias={portada.noticias ?? []} />

      <section className="informate">
        <h2>Informate</h2>
        <ul>
          {portada.informate.map((f) => (
            <li key={f.id}>
              <EnlaceGuia id={f.id}>
                <Icono nombre={f.icono} tamano={24} />
                <strong>{f.titulo}</strong>
                <span>{f.resumen}</span>
              </EnlaceGuia>
            </li>
          ))}
        </ul>
      </section>

      {ficha && <GuiaModal ficha={ficha} onClose={() => navigate(-1)} />}
    </>
  );
}

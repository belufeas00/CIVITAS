import { fechaLarga, type FichaPortada, type Noticia, type Novedad } from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../lib/apiClient";
import { rutaDe } from "../lib/portada";
import { FechasOficiales } from "./FechasOficiales";
import { ImagenNoticia } from "./ImagenNoticia";

type Props = {
  ficha: FichaPortada | Novedad | Noticia;
  titulo: ReactNode;
  subtitulo: "h2" | "h3";
};

export function GuiaContenido({ ficha, titulo, subtitulo: Subtitulo }: Props) {
  const { data: elecciones } = useQuery({
    queryKey: ["elecciones"],
    queryFn: () => apiClient.listarElecciones(),
    throwOnError: false,
  });
  const internos = ficha.internos.flatMap((e) => {
    const ruta = rutaDe(e.destino, elecciones);
    return ruta ? [{ texto: e.texto, ruta }] : [];
  });

  return (
    <>
      {"etiqueta" in ficha && <p className="guia__etiqueta">{ficha.etiqueta}</p>}
      {titulo}
      {"fecha" in ficha && ficha.fecha && <p className="guia__fecha">{fechaLarga(ficha.fecha)}</p>}
      {"publicada" in ficha && (
        <>
          <p className="guia__fecha">{fechaLarga(ficha.publicada)}</p>
          {ficha.imagen && <ImagenNoticia src={ficha.imagen} />}
        </>
      )}
      {ficha.detalle.map((parrafo, i) => (
        <p key={i}>{parrafo}</p>
      ))}

      {ficha.fechas.length > 0 && <FechasOficiales fechas={ficha.fechas} />}

      {ficha.oficiales.length > 0 && (
        <>
          <Subtitulo>{"publicada" in ficha ? "Fuente" : "Páginas oficiales"}</Subtitulo>
          <ul className="guia__lista">
            {ficha.oficiales.map((o) => (
              <li key={o.url}>
                <a href={o.url} target="_blank" rel="noopener noreferrer">
                  <span>
                    <strong>{o.texto}</strong>
                    <small>{o.organismo}</small>
                  </span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      {internos.length > 0 && (
        <>
          <Subtitulo>En CIVITAS</Subtitulo>
          <div className="guia__internos">
            {internos.map((i) => (
              <Link key={i.texto} to={i.ruta} className="chip-filtro">
                {i.texto}
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}

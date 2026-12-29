import type { Noticia, Novedad, Portada } from "@civitas/shared";
import type { Noticia as NoticiaGuardada } from "@prisma/client";
import { diaArgentino } from "../common/hora-argentina";
import { CONGRESO_SIN_SESION, INFORMATE, NOVEDADES, REVISADO, SUGERENCIAS } from "./portada.datos";

export interface SesionFutura {
  fecha: Date;
  conHora: boolean;
  titulo: string;
  descripcion: string | null;
  fuenteDescripcion: string;
  fuenteUrl: string | null;
}

const ZONA = "America/Argentina/Buenos_Aires";

function tarjetaCongreso(sesion: SesionFutura | null): Novedad {
  if (!sesion) return CONGRESO_SIN_SESION;
  const hora = sesion.conHora
    ? sesion.fecha.toLocaleTimeString("es-AR", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hour12: false })
    : null;
  return {
    ...CONGRESO_SIN_SESION,
    titulo: sesion.titulo,
    fecha: diaArgentino(sesion.fecha),
    resumen: hora ? `Empieza a las ${hora}.` : "Todavía no se publicó la hora.",
    detalle: [sesion.descripcion ?? "Todavía no se publicó qué proyectos se van a votar."],
    oficiales: sesion.fuenteUrl
      ? [{ texto: "Ver la convocatoria", organismo: sesion.fuenteDescripcion, url: sesion.fuenteUrl }]
      : CONGRESO_SIN_SESION.oficiales,
  };
}

export function aNoticia(n: NoticiaGuardada): Noticia {
  return {
    id: n.id,
    icono: "temas",
    titulo: n.titulo,
    resumen: n.resumen,
    detalle: n.texto.split("\n").flatMap((p) => p.trim() || []),
    fechas: [],
    oficiales: n.fuenteUrl
      ? [{ texto: n.fuente ?? "Ver la fuente", organismo: new URL(n.fuenteUrl).hostname, url: n.fuenteUrl }]
      : [],
    internos: [],
    publicada: n.fecha.toISOString().slice(0, 10),
    imagen: n.imagenUrl,
  };
}

export function armarPortada(ahora: Date, sesion: SesionFutura | null, noticias: NoticiaGuardada[] = []): Portada {
  const hoy = diaArgentino(ahora);
  const novedades = NOVEDADES.flatMap((n): Novedad[] => {
    if (n.fecha && n.fecha < hoy) return [];
    if (n.fechas.length === 0) return [n];
    const fechas = n.fechas.filter((f) => f.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha));
    if (fechas.length === 0) return [];
    return [{ ...n, fechas, fecha: fechas[0].fecha, titulo: `Vota ${fechas[0].texto}` }];
  });
  novedades.splice(1, 0, tarjetaCongreso(sesion));
  return {
    novedades,
    noticias: noticias.map(aNoticia),
    informate: INFORMATE,
    sugerencias: SUGERENCIAS,
    revisado: REVISADO,
  };
}

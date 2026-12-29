import type { NombreIcono } from "./lineaDeTiempo";

export type DestinoInterno =
  | { pagina: "eleccion" | "afinidad"; anio: number }
  | { pagina: "partidos" | "temas" | "composicion" | "leyes" | "estado" | "agenda" };

export interface EnlaceInterno {
  texto: string;
  destino: DestinoInterno;
}

export interface EnlaceOficial {
  texto: string;
  organismo: string;
  url: string;
}

export interface FechaPortada {
  fecha: string;
  texto: string;
  fuente: EnlaceOficial;
}

export interface FichaPortada {
  id: string;
  icono: NombreIcono;
  titulo: string;
  resumen: string;
  detalle: string[];
  fechas: FechaPortada[];
  oficiales: EnlaceOficial[];
  internos: EnlaceInterno[];
}

export interface Novedad extends FichaPortada {
  etiqueta: string;
  fecha: string | null;
}

export interface Noticia extends FichaPortada {
  publicada: string;
  imagen: string | null;
}

export interface Sugerencia {
  id: string;
  icono: NombreIcono;
  titulo: string;
  texto: string;
  enlace: EnlaceInterno;
}

export interface Portada {
  novedades: Novedad[];
  noticias: Noticia[];
  informate: FichaPortada[];
  sugerencias: Sugerencia[];
  revisado: string;
}

export function buscarFicha(portada: Portada, id: string | undefined): FichaPortada | Novedad | Noticia | undefined {
  return [...portada.novedades, ...(portada.noticias ?? []), ...portada.informate].find((f) => f.id === id);
}

const aFechaLocal = (fecha: string) => {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
};

const conMayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function fechaLarga(fecha: string): string {
  const texto = aFechaLocal(fecha).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return conMayuscula(texto.replace(",", ""));
}

export function diasHasta(fecha: string, hoy = new Date()): number {
  const desde = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((aFechaLocal(fecha).getTime() - desde.getTime()) / 86_400_000);
}

export function cuantoFalta(fecha: string, hoy = new Date()): string {
  const dias = diasHasta(fecha, hoy);
  if (dias <= 0) return "Es hoy";
  return dias === 1 ? "Falta 1 día" : `Faltan ${dias} días`;
}

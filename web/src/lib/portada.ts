import type { DestinoInterno, Eleccion } from "@civitas/shared";

const RUTAS = {
  partidos: "/partidos",
  temas: "/temas",
  composicion: "/hemiciclo",
  leyes: "/legislativo",
  estado: "/estado",
  agenda: "/agenda",
} as const;

export function rutaDe(destino: DestinoInterno, elecciones: Eleccion[] = []): string | null {
  if (!("anio" in destino)) return RUTAS[destino.pagina];
  const eleccion = elecciones.find((e) => e.anio === destino.anio && e.tipo !== "PROVINCIAL");
  if (!eleccion) return null;
  return `/elecciones/${eleccion.id}${destino.pagina === "afinidad" ? "/afinidad" : ""}`;
}

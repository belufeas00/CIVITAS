import type { DestinoInterno, Eleccion } from "@civitas/shared";
import type { Navegacion } from "../navigation/types";

const PANTALLAS = {
  partidos: "Partidos",
  temas: "Temas",
  composicion: "Hemiciclo",
  leyes: "PoderLegislativo",
  estado: "Estado",
  agenda: "Agenda",
} as const;

export function irA(navigation: Navegacion, destino: DestinoInterno, elecciones: Eleccion[] = []) {
  if (!("anio" in destino)) return navigation.navigate(PANTALLAS[destino.pagina]);
  const eleccion = elecciones.find((e) => e.anio === destino.anio && e.tipo !== "PROVINCIAL");
  if (!eleccion) return;
  navigation.navigate(destino.pagina === "afinidad" ? "Afinidad" : "EleccionDetalle", { eleccionId: eleccion.id });
}

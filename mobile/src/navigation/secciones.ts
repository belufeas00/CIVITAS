import type { NombreIcono } from "@civitas/shared";
import type { RootStackParamList } from "./types";

type SinParametros = {
  [K in keyof RootStackParamList]: undefined extends RootStackParamList[K] ? K : never;
}[keyof RootStackParamList];

export type Destino = { pantalla: SinParametros } | { pantalla: "Guia"; id: string };
export type EnlaceSeccion = { destino: Destino; texto: string; icono: NombreIcono };

export const SECCIONES: { titulo: string; enlaces: EnlaceSeccion[] }[] = [
  {
    titulo: "Para votar",
    enlaces: [
      { destino: { pantalla: "Guia", id: "como-votar" }, texto: "Cómo votar", icono: "votar" },
      { destino: { pantalla: "Guia", id: "donde-voto" }, texto: "Dónde voto", icono: "ubicacion" },
      { destino: { pantalla: "Afinidad" }, texto: "Test de afinidad", icono: "ayuda" },
    ],
  },
  {
    titulo: "Elecciones",
    enlaces: [
      { destino: { pantalla: "Historia" }, texto: "Elecciones desde 1983", icono: "historia" },
      { destino: { pantalla: "Partidos" }, texto: "Partidos", icono: "partidos" },
      { destino: { pantalla: "Temas" }, texto: "Temas", icono: "temas" },
      { destino: { pantalla: "Politicos" }, texto: "Políticos", icono: "perfil" },
    ],
  },
  {
    titulo: "Congreso",
    enlaces: [
      { destino: { pantalla: "Legisladores" }, texto: "Legisladores", icono: "legisladores" },
      { destino: { pantalla: "Hemiciclo" }, texto: "Composición", icono: "composicion" },
      { destino: { pantalla: "PoderLegislativo" }, texto: "Leyes y proyectos", icono: "leyes" },
    ],
  },
  {
    titulo: "Gobierno",
    enlaces: [
      { destino: { pantalla: "Estado" }, texto: "Estado", icono: "estado" },
      { destino: { pantalla: "Agenda" }, texto: "Agenda", icono: "agenda" },
    ],
  },
  {
    titulo: "Sobre CIVITAS",
    enlaces: [
      { destino: { pantalla: "Fuentes" }, texto: "Fuentes de datos", icono: "datos" },
      { destino: { pantalla: "Reclamos" }, texto: "Quejas y sugerencias", icono: "debate" },
    ],
  },
];

export const rutaDe = (d: Destino) =>
  d.pantalla === "Guia" ? { name: d.pantalla, params: { id: d.id } } : { name: d.pantalla };

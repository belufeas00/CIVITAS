import type { NombreIcono } from "@civitas/shared";

export type Enlace = { a: string; texto: string; icono: NombreIcono };

export const SECCIONES: { titulo: string; enlaces: Enlace[] }[] = [
  {
    titulo: "Para votar",
    enlaces: [
      { a: "/guia/como-votar", texto: "Cómo votar", icono: "votar" },
      { a: "/guia/donde-voto", texto: "Dónde voto", icono: "ubicacion" },
      { a: "/test-de-afinidad", texto: "Test de afinidad", icono: "ayuda" },
    ],
  },
  {
    titulo: "Elecciones",
    enlaces: [
      { a: "/elecciones", texto: "Elecciones desde 1983", icono: "historia" },
      { a: "/partidos", texto: "Partidos", icono: "partidos" },
      { a: "/temas", texto: "Temas", icono: "temas" },
      { a: "/politicos", texto: "Políticos", icono: "perfil" },
    ],
  },
  {
    titulo: "Congreso",
    enlaces: [
      { a: "/hemiciclo", texto: "Composición", icono: "composicion" },
      { a: "/legislativo", texto: "Leyes y proyectos", icono: "leyes" },
    ],
  },
  {
    titulo: "Gobierno",
    enlaces: [
      { a: "/estado", texto: "Estado", icono: "estado" },
      { a: "/agenda", texto: "Agenda", icono: "agenda" },
    ],
  },
  {
    titulo: "Sobre CIVITAS",
    enlaces: [
      { a: "/transparencia", texto: "Fuentes de datos", icono: "datos" },
      { a: "/reclamos", texto: "Quejas y sugerencias", icono: "debate" },
    ],
  },
];

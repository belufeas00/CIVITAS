import type { EstadoFuente } from "./types";

export interface FuenteDeDatos {
  datos: string;
  organismo: string;
  sitios: { nombre: string; url: string }[];
  actualizacion: string;
  limite?: string;
  clave?: string;
}

export const FUENTES_DE_DATOS: FuenteDeDatos[] = [
  {
    datos: "Propuestas de los partidos y preguntas del test de afinidad",
    organismo: "Justicia Nacional Electoral",
    sitios: [{ nombre: "Plataformas electorales", url: "https://www.electoral.gob.ar" }],
    actualizacion: "Se cargan a mano, a partir de las plataformas que presentó cada partido.",
    limite:
      "Solo están las de la elección presidencial 2023. Si una plataforma no habla de un tema, la propuesta queda sin datos.",
  },
  {
    datos: "Candidaturas nacionales desde 1983",
    organismo: "Justicia Nacional Electoral",
    sitios: [{ nombre: "Listas de candidatos por elección", url: "https://www.electoral.gob.ar" }],
    actualizacion: "Cada archivo se publica una vez, después del cierre de listas.",
    clave: "cne_candidaturas",
  },
  {
    datos: "Diputados en funciones",
    organismo: "Cámara de Diputados de la Nación",
    sitios: [{ nombre: "Nómina de diputados", url: "https://www.hcdn.gob.ar/diputados/" }],
    actualizacion: "Se consulta con un proceso automático. El equipo revisa cada cambio antes de publicarlo.",
    clave: "hcdn_nomina",
  },
  {
    datos: "Votaciones de Diputados",
    organismo: "Cámara de Diputados de la Nación",
    sitios: [{ nombre: "Datos abiertos de Diputados", url: "https://datos.hcdn.gob.ar" }],
    actualizacion: "Se consulta con un proceso automático. El equipo revisa cada cambio antes de publicarlo.",
    limite: "La base abierta de la Cámara no trae votaciones posteriores a enero de 2020.",
    clave: "hcdn_votaciones",
  },
  {
    datos: "Senadores en funciones",
    organismo: "Senado de la Nación",
    sitios: [{ nombre: "Datos abiertos del Senado", url: "https://www.senado.gob.ar/micrositios/DatosAbiertos/" }],
    actualizacion: "Se consulta con un proceso automático. El equipo revisa cada cambio antes de publicarlo.",
    clave: "senado_nomina",
  },
  {
    datos: "Votaciones del Senado",
    organismo: "Senado de la Nación",
    sitios: [{ nombre: "Votaciones del Senado", url: "https://www.senado.gob.ar/votaciones/actas" }],
    actualizacion: "Se consulta con un proceso automático. El equipo revisa cada cambio antes de publicarlo.",
    clave: "senado_votaciones",
  },
  {
    datos: "Leyes nacionales",
    organismo: "Ministerio de Justicia",
    sitios: [{ nombre: "Base InfoLEG", url: "https://datos.jus.gob.ar/dataset/base-de-datos-legislativos-infoleg" }],
    actualizacion: "Se consulta con un proceso automático. El equipo revisa cada cambio antes de publicarlo.",
    limite:
      "La votación de cada ley la buscamos en las actas del Senado, por número de expediente. Si ninguna acta la nombra, no mostramos votación; si hay dudas, lo avisamos.",
    clave: "infoleg_leyes",
  },
  {
    datos: "Agenda del Senado",
    organismo: "Senado de la Nación",
    sitios: [
      { nombre: "Agenda parlamentaria", url: "https://www.senado.gob.ar/parlamentario/Agenda/AgendaWeb/28,12,2026" },
    ],
    actualizacion: "Se consulta con un proceso automático: la semana actual y las tres siguientes.",
    clave: "senado_agenda",
  },
  {
    datos: "Audiencias de funcionarios",
    organismo: "Poder Ejecutivo Nacional",
    sitios: [
      {
        nombre: "Registro Único de Audiencias de Gestión de Intereses",
        url: "https://datos.gob.ar/dataset/registro-unico-de-audiencias-de-gestion-de-intereses",
      },
    ],
    actualizacion: "Se cargan a mano.",
  },
  {
    datos: "Estructura del Estado y autoridades",
    organismo: "Poder Ejecutivo Nacional",
    sitios: [
      {
        nombre: "Decreto 50/2019, texto actualizado",
        url: "https://www.argentina.gob.ar/normativa/nacional/decreto-50-2019-333535/actualizacion",
      },
      { nombre: "Nóminas oficiales de autoridades", url: "https://www.argentina.gob.ar" },
    ],
    actualizacion: "Se cargan a mano. Cada organismo enlaza la norma o la nómina de la que sale.",
  },
  {
    datos: "Trayectoria de los políticos",
    organismo: "Fuentes oficiales y periodísticas",
    sitios: [
      { nombre: "Boletín Oficial", url: "https://www.boletinoficial.gob.ar" },
      { nombre: "Justicia Nacional Electoral", url: "https://www.electoral.gob.ar" },
      { nombre: "Chequeado", url: "https://chequeado.com" },
    ],
    actualizacion: "Se investiga a mano, persona por persona.",
    limite:
      "Cada dato dice si su fuente es primaria, secundaria o de hemeroteca (prensa y Wikipedia, sin verificar con un documento oficial).",
  },
];

export function ultimaConsulta(fuente: FuenteDeDatos, estados: EstadoFuente[]): string | null {
  const { clave } = fuente;
  if (!clave) return null;
  const fechas = estados.filter((e) => e.fuente.startsWith(clave)).map((e) => e.ultimaEjecucionEn);
  return fechas.sort().at(-1) ?? null;
}

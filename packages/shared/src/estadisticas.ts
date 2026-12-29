export const RANGOS_EDAD = ["Hasta 24", "25 a 34", "35 a 49", "50 a 64", "65 o más"] as const;
export type RangoEdad = (typeof RANGOS_EDAD)[number];

export function rangoDeEdad(anioNacimiento: number, ahora = new Date()): RangoEdad {
  const edad = ahora.getFullYear() - anioNacimiento;
  if (edad <= 24) return "Hasta 24";
  if (edad <= 34) return "25 a 34";
  if (edad <= 49) return "35 a 49";
  if (edad <= 64) return "50 a 64";
  return "65 o más";
}

export const AVISO_ESTADISTICAS =
  "En las estadísticas usamos tu rango de edad, tu provincia y tus respuestas sumadas a las de otras personas, nunca con tu nombre.";

export const PLATAFORMAS_VISITA = ["WEB", "APP"] as const;
export type PlataformaVisita = (typeof PLATAFORMAS_VISITA)[number];

export const SECCIONES_VISITA = {
  inicio: "Inicio",
  elecciones: "Elecciones",
  afinidad: "Test de afinidad",
  comparador: "Comparador",
  candidatos: "Candidatos",
  partidos: "Partidos",
  temas: "Temas",
  composicion: "Composición del Congreso",
  leyes: "Leyes y proyectos",
  legisladores: "Legisladores",
  votaciones: "Votaciones del Congreso",
  politicos: "Buscador de políticos",
  estado: "Estado",
  agenda: "Agenda",
  favoritos: "Favoritos",
  notificaciones: "Notificaciones",
  cuenta: "Cuenta y perfil",
  transparencia: "Transparencia",
  reclamos: "Quejas y sugerencias",
} as const;
export type SeccionVisita = keyof typeof SECCIONES_VISITA;

export interface VisitaInput {
  seccion: SeccionVisita;
  plataforma: PlataformaVisita;
  rangoEdad?: RangoEdad;
}

export type ValorProtegido = number | null;

export interface CuadroPorEdad {
  filas: { nombre: string; total: ValorProtegido; porRango: ValorProtegido[] }[];
}

export interface GrupoRespuestas {
  grupo: string;
  personas: ValorProtegido;
  porcentajes: number[];
}

export interface FilaProvincia {
  nombre: string;
  personas: number;
  terminaronTest: ValorProtegido;
  temaPrincipal: { nombre: string; porcentaje: number } | null;
}

export interface EstadisticasAdmin {
  minimo: number;
  dias: number;
  personas: {
    registradas: number;
    nuevas: number;
    terminaronTest: number;
    conTestSinTerminar: number;
    siguenAlgo: number;
  };
  registradasPorEdad: CuadroPorEdad;
  provincias: { filas: FilaProvincia[]; ocultas: number };
  temasPrioritarios: CuadroPorEdad;
  favoritos: { candidatos: CuadroPorEdad; propuestas: CuadroPorEdad; legisladores: CuadroPorEdad };
  test: {
    elecciones: { id: string; nombre: string }[];
    eleccionId: string | null;
    personas: number;
    preguntas: {
      id: string;
      tema: string;
      texto: string;
      opciones: { texto: string; valor: number }[];
      grupos: GrupoRespuestas[];
      gruposPorProvincia: GrupoRespuestas[];
    }[];
    afinidad: { tema: string; cuadro: CuadroPorEdad }[];
  };
  visitas: {
    porDia: { dia: string; web: number; app: number }[];
    porSeccion: { seccion: string; web: number; app: number }[];
    porEdad: CuadroPorEdad;
  };
}

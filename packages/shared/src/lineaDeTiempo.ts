import { nombreLegible, sinTildes, tituloDesdeMayusculas } from "./texto";
import type { CandidatoEnEleccion, CandidaturaResumen, CandidaturasPorEleccion, Eleccion } from "./types";

export const ICONOS = {
  inicio: "M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5",
  menu: "M4 6h16M4 12h16M4 18h16",
  cerrar: "M6 6l12 12M18 6L6 18",
  volver: "M15 5l-7 7 7 7",
  desplegar: "M6 9l6 6 6-6",
  partidos: "M5 21V4M5 4h13l-3 4.5 3 4.5H5",
  temas: "M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5",
  legisladores:
    "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 010 6.3M18 14.5c2.2.8 3.5 2.8 3.5 5.5",
  composicion: "M3 19a9 9 0 0118 0M7.5 19a4.5 4.5 0 019 0M3 19h4.5M16.5 19H21",
  leyes: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7",
  estado: "M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18M4 18h16",
  agenda: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",
  favoritos: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.8l-5.3 2.9 1.1-5.9L3.5 9.7l5.9-.8z",
  notificaciones: "M6 17V11a6 6 0 0112 0v6l1.5 2h-15zM10 21h4",
  perfil: "M12 12a4 4 0 100-8 4 4 0 000 8M4.5 21c0-4 3.3-7 7.5-7s7.5 3 7.5 7",
  admin: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
  votar: "M4 11h16v10H4zM8 11V3h8v8M9.5 15.5h5M10 7l1.5 1.5L14.5 5.5",
  ubicacion: "M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5",
  buscar: "M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13M15.5 15.5L21 21",
  datos:
    "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  historia: "M12 21a9 9 0 100-18 9 9 0 000 18M12 7v5l3.5 2",
  ayuda: "M12 21a9 9 0 100-18 9 9 0 000 18M9.5 9.5a2.5 2.5 0 115 0c0 1.7-2.5 2-2.5 3.8M12 16.8v.2",
  debate: "M3 4h12v8H8l-3 3v-3H3zM18 9h3v8h-2v3l-3-3h-5v-2",
  salir: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
} as const;

export type NombreIcono = keyof typeof ICONOS;

function esLaMismaPersona(nombre: string, nombreOficial: string): boolean {
  const [primero, ...resto] = sinTildes(nombre).split(" ");
  const [apellidos, nombres = []] = sinTildes(nombreOficial)
    .split(",")
    .map((x) => x.trim().split(" "));
  return nombres.includes(primero) && resto.some((x) => x.length > 2 && apellidos.includes(x));
}

export interface FormulaPresidencial {
  presidente: string;
  vicepresidente: string | null;
  agrupacion: string;
  colorHex: string | null;
  gano: boolean;
  partidoId: string | null;
  legisladorId: string | null;
  candidatoId: string | null;
}

export function formulasPresidenciales(
  eleccion: Eleccion,
  datos: CandidaturasPorEleccion,
  candidatos: CandidatoEnEleccion[] = [],
): FormulaPresidencial[] {
  const vistos = new Set<string>();
  const formulas = datos.partidos
    .flatMap((g) => {
      const presidente = g.candidaturas.find((c) => c.subcategoria === "PRESIDENTE");
      if (!presidente) return [];
      const vice = g.candidaturas.find((c) => c.subcategoria === "VICEPRESIDENTE");
      const gano = !!eleccion.ganador && esLaMismaPersona(eleccion.ganador.presidente, presidente.nombreCompleto);
      const agrupacion = tituloDesdeMayusculas(presidente.agrupacion ?? g.agrupacionNombre);
      return {
        presidente: nombreLegible(presidente.nombreCompleto),
        vicepresidente: vice ? nombreLegible(vice.nombreCompleto) : null,
        agrupacion: gano ? eleccion.ganador!.alianza : agrupacion,
        colorHex: (gano ? eleccion.partidoGanador : g.partido)?.colorHex ?? null,
        gano,
        partidoId: g.partido?.id ?? null,
        legisladorId: presidente.legisladorId,
        candidatoId: null as string | null,
        nombreOficial: presidente.nombreCompleto,
        principal: gano && agrupacion === eleccion.ganador!.alianza,
      };
    })
    .sort((a, b) => Number(b.gano) - Number(a.gano) || Number(b.principal) - Number(a.principal))
    .filter((f) => !vistos.has(f.presidente) && vistos.add(f.presidente))
    .map(({ principal: _principal, nombreOficial, ...f }) => {
      const c = candidatos.find((x) => esLaMismaPersona(`${x.nombre} ${x.apellido}`, nombreOficial));
      return c ? { ...f, ...desdeCandidato(c), agrupacion: f.agrupacion, gano: f.gano || c.esGanador } : f;
    });
  const sinLista = candidatos.filter((c) => !formulas.some((f) => f.candidatoId === c.id)).map(desdeCandidato);
  return [...formulas, ...sinLista].sort((a, b) => Number(b.gano) - Number(a.gano));
}

function desdeCandidato(c: CandidatoEnEleccion): FormulaPresidencial {
  return {
    presidente: `${c.nombre} ${c.apellido}`,
    vicepresidente: c.companeroFormula,
    agrupacion: c.partido.nombre,
    colorHex: c.partido.colorHex,
    gano: c.esGanador,
    partidoId: c.partido.id,
    legisladorId: c.legisladorId,
    candidatoId: c.id,
  };
}

export function cabezasDeLista(candidaturas: CandidaturaResumen[]): { cargo: string; persona: CandidaturaResumen }[] {
  return Object.entries(CARGOS_LEGISLATIVOS).flatMap(([codigo, cargo]) => {
    const lista = candidaturas.filter((c) => c.cargo === codigo && !c.subcategoria.startsWith("SUPLENTE"));
    if (lista.length === 0) return [];
    return { cargo, persona: lista.reduce((a, b) => ((b.posicion ?? 99) < (a.posicion ?? 99) ? b : a)) };
  });
}

export const CARGOS_LEGISLATIVOS: Record<string, string> = {
  "SENADORES NACIONALES": "Senado",
  "DIPUTADOS NACIONALES": "Diputados",
  "PARLAMENTARIOS DEL MERCOSUR": "Parlamento del Mercosur",
};

function bancasEnJuego(anio: number): string {
  if (anio < 2001) return "Se renovó la mitad de Diputados. Al Senado todavía no se lo elegía por voto directo.";
  if (anio === 2001) return "Se renovó la mitad de Diputados y, por primera vez con voto directo, el Senado completo.";
  return "Se renovó la mitad de Diputados y un tercio del Senado.";
}

const MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");

export function resumenEleccion(e: Eleccion): string {
  const fecha = new Date(e.fecha);
  const partes = [`Se votó el ${fecha.getUTCDate()} de ${MESES[fecha.getUTCMonth()]} de ${e.anio}.`];
  if (e.tipo === "LEGISLATIVA") partes.push(bancasEnJuego(e.anio));
  if (e.ganador) {
    const { presidente, vicepresidente, balotaje } = e.ganador;
    partes.push(`Ganó ${balotaje ? "en balotaje " : ""}${presidente}, con ${vicepresidente} en la vicepresidencia.`);
    if (e.gobernaba) {
      partes.push(
        e.gobernaba.presidente === presidente
          ? "Renovó su mandato."
          : `Hasta entonces gobernaba ${e.gobernaba.presidente}.`,
      );
    }
  }
  return partes.join(" ");
}

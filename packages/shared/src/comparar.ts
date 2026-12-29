import type { Candidato, PartidoPolitico, Propuesta, Tema } from "./types";

export interface Comparado {
  id: string;
  nombre: string;
  partido: PartidoPolitico;
  candidatoId: string | null;
}

export function armarComparados(
  candidatos: Candidato[],
  partidos: PartidoPolitico[],
  propuestas: Propuesta[],
): Comparado[] {
  const conCandidato = new Set(candidatos.map((c) => c.partido.id));
  const conPropuestas = new Set(propuestas.map((p) => p.partidoId));
  return [
    ...candidatos.map((c) => ({
      id: c.id,
      nombre: `${c.nombre} ${c.apellido}`,
      partido: c.partido,
      candidatoId: c.id,
    })),
    ...partidos
      .filter((p) => conPropuestas.has(p.id) && !conCandidato.has(p.id))
      .map((p) => ({ id: p.id, nombre: p.nombre, partido: p, candidatoId: null })),
  ];
}

export const propuestasDe = (propuestas: Propuesta[], comparado: Comparado, tema: Tema) =>
  propuestas.filter((p) => p.partidoId === comparado.partido.id && p.temas.some((t) => t.id === tema.id));

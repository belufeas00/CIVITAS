import { PrismaClient } from "@prisma/client";
import { sinTildes } from "@civitas/shared";

export const COINCIDENCIA_SEGURA = 0.7;
export const COINCIDENCIA_MINIMA = 0.2;

const LARGO_RAIZ = 8;

function palabras(texto: string): Set<string> {
  const encontradas = sinTildes(texto).match(/[A-Z]{4,}|\d[\d.]*\d/g) ?? [];
  return new Set(encontradas.map((p) => p.slice(0, LARGO_RAIZ).replace(/\./g, "")));
}

export type Comparador = (textoLey: string, tituloVotacion: string) => number;

export function crearComparador(textos: string[]): Comparador {
  const apariciones = new Map<string, number>();
  for (const texto of textos) for (const p of palabras(texto)) apariciones.set(p, (apariciones.get(p) ?? 0) + 1);
  const peso = (p: string) => Math.max(0, Math.log(textos.length / (1 + (apariciones.get(p) ?? 0))));

  return (textoLey, tituloVotacion) => {
    const deLaLey = palabras(textoLey);
    let total = 0;
    let comun = 0;
    for (const p of palabras(tituloVotacion)) {
      total += peso(p);
      if (deLaLey.has(p)) comun += peso(p);
    }
    return total > 0 ? comun / total : 0;
  };
}

export async function cargarComparador(prisma: PrismaClient): Promise<Comparador> {
  const [votaciones, leyes] = await Promise.all([
    prisma.votacion.findMany({ where: { camara: "SENADO" }, select: { titulo: true } }),
    prisma.ley.findMany({ where: { extractoSenado: { not: null } }, select: { extractoSenado: true } }),
  ]);
  return crearComparador([...votaciones.map((v) => v.titulo), ...leyes.map((l) => l.extractoSenado!)]);
}

export interface VotacionElegida {
  id: string;
  confirmada: boolean;
}

export interface VotacionCandidata {
  id: string;
  titulo: string;
  resultado: string;
  fecha: Date;
  hora: string | null;
  referencias: string[];
}

function ordenDeAlcance(titulo: string): number {
  const enGeneral = titulo.includes("EN GENERAL");
  const enParticular = titulo.includes("EN PARTICULAR");
  if (enGeneral) return enParticular ? 0 : 1;
  return enParticular ? 3 : 2;
}

export function elegirVotacion(
  comparar: Comparador,
  ley: { texto: string; referencias: string[] },
  candidatas: VotacionCandidata[],
): VotacionElegida | null {
  const aprobadas = candidatas.filter((c) => c.resultado.toUpperCase() === "AFIRMATIVO");

  const porReferencia = aprobadas
    .filter((c) => c.referencias.some((r) => ley.referencias.includes(r)))
    .sort(
      (a, b) =>
        b.fecha.getTime() - a.fecha.getTime() ||
        ordenDeAlcance(a.titulo) - ordenDeAlcance(b.titulo) ||
        a.referencias.length - b.referencias.length ||
        (b.hora ?? "").localeCompare(a.hora ?? ""),
    );
  if (porReferencia.length > 0) return { id: porReferencia[0].id, confirmada: true };

  const parecidas = aprobadas
    .filter((c) => c.referencias.length === 0)
    .map((c) => ({ id: c.id, coincidencia: comparar(ley.texto, c.titulo), alcance: ordenDeAlcance(c.titulo) }))
    .filter((c) => c.coincidencia >= COINCIDENCIA_MINIMA);
  const seguras = parecidas.filter((c) => c.coincidencia >= COINCIDENCIA_SEGURA);
  if (seguras.length > 0) return { id: seguras.sort((a, b) => a.alcance - b.alcance)[0].id, confirmada: true };
  if (parecidas.length > 0)
    return { id: parecidas.sort((a, b) => b.coincidencia - a.coincidencia)[0].id, confirmada: false };
  return null;
}

export const textoDeLey = (
  ley: { tituloResumido: string | null; tituloSumario: string | null; textoResumido: string | null },
  extracto: string | null,
) => [extracto, ley.tituloResumido, ley.tituloSumario, ley.textoResumido].filter(Boolean).join(" ");

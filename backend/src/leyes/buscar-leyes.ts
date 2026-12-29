import { coincide } from "@civitas/shared";
import type { Ley } from "@prisma/client";
import { LEYES_CONOCIDAS, type LeyReciente } from "./leyes-conocidas";

export function numerosConocidos(palabras: string[]): string[] {
  if (palabras.length === 0) return [];
  return Object.entries(LEYES_CONOCIDAS)
    .filter(([numero, l]) => coincide(`${numero} ${l.nombre} ${l.resumen}`, palabras))
    .map(([numero]) => numero);
}

export const idReciente = (numero: string) => `reciente-${numero}`;

export function leyDesdeReciente(l: LeyReciente): Ley & { votacionSenado: null } {
  return {
    id: idReciente(l.numero),
    idNormaOrigen: 0,
    tipoNorma: "Ley",
    numeroNorma: l.numero,
    claseNorma: null,
    organismoOrigen: null,
    fechaSancion: new Date(`${l.fechaSancion}T00:00:00Z`),
    numeroBoletin: null,
    fechaBoletin: null,
    paginaBoletin: null,
    tituloResumido: null,
    tituloSumario: null,
    textoResumido: null,
    observaciones: null,
    textoOriginalUrl: l.fuenteUrl,
    textoActualizadoUrl: null,
    modificadaPorCount: 0,
    modificaACount: 0,
    expedienteSenado: l.expediente,
    fechaSancionSenado: null,
    extractoSenado: l.extracto,
    votacionSenadoConfirmada: false,
    vinculacionSenadoIntentadaEn: null,
    votacionSenadoId: null,
    votacionSenado: null,
  };
}

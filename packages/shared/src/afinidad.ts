import { ApiError } from "./apiClient";
import type { IniciarTestResult } from "./types";

export function preguntaInicial({ preguntas, respondidas }: IniciarTestResult): number {
  const pendiente = preguntas.findIndex((p) => !(respondidas ?? []).includes(p.id));
  return pendiente === -1 ? Math.max(0, preguntas.length - 1) : pendiente;
}

export const AVISO_TEST_RETOMADO = "Seguís el test desde donde lo habías dejado.";
export const AVISO_TEST_SIN_PREGUNTAS = "Esta elección todavía no tiene preguntas cargadas.";

export const mensajeErrorTest = (error: unknown) =>
  error instanceof ApiError && [403, 404].includes(error.status)
    ? error.message
    : "No pudimos preparar el test. Revisá tu conexión y volvé a intentar.";

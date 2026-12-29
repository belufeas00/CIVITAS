import {
  armarVistaPorVoto as armarVistaPorVotoShared,
  type VotoDeLegisladorEnActa,
  type VotoValor,
} from "@civitas/shared";

export {
  ABREVIATURA_VOTO,
  ETIQUETA_VOTO,
  RADIO_PUNTO,
  agruparVotosPorBloque,
  cajaHemiciclo,
  calcularAsientos,
  type DesgloseBloque,
} from "@civitas/shared";

export const COLOR_VOTO: Record<VotoValor, string> = {
  AFIRMATIVO: "var(--viz-good)",
  NEGATIVO: "var(--viz-critical)",
  ABSTENCION: "var(--viz-warning)",
  AUSENTE: "var(--viz-neutral)",
};

export const CLASE_VOTO: Record<VotoValor, string> = {
  AFIRMATIVO: "chip-voto chip-voto--afirmativo",
  NEGATIVO: "chip-voto chip-voto--negativo",
  ABSTENCION: "chip-voto chip-voto--abstencion",
  AUSENTE: "chip-voto chip-voto--ausente",
};

export function armarVistaPorVoto(votos: VotoDeLegisladorEnActa[]) {
  return armarVistaPorVotoShared(votos, COLOR_VOTO);
}

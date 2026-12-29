import type { CandidaturaResumen, PartidoDetalle, PartidoPolitico as PartidoDto, VotoValor } from "@civitas/shared";
import { Candidatura, Legislador, PartidoPolitico, VotoLegislador } from "@prisma/client";
import { mapCandidatoEnEleccion } from "../elecciones/elecciones.mapper";
import { mapLegislador } from "../legislatura/legislatura.mapper";

const VOTOS_VACIO: Record<VotoValor, number> = {
  AFIRMATIVO: 0,
  NEGATIVO: 0,
  ABSTENCION: 0,
  AUSENTE: 0,
};

export function mapPartido(p: PartidoPolitico): PartidoDto {
  return {
    id: p.id,
    nombre: p.nombre,
    siglas: p.siglas,
    colorHex: p.colorHex,
    logoUrl: p.logoUrl,
    descripcion: p.descripcion,
  };
}

type CandidatoEnEleccionRaw = Parameters<typeof mapCandidatoEnEleccion>[0];

export function mapCandidaturaResumen(c: Candidatura): CandidaturaResumen {
  return {
    id: c.id,
    anio: c.anio,
    cargo: c.cargo,
    distrito: c.distrito,
    subcategoria: c.subcategoria,
    posicion: c.posicion,
    agrupacion: c.agrupacion,
    nombreCompleto: c.nombreCompleto,
    legisladorId: c.legisladorId,
    candidatoId: c.candidatoId,
  };
}

export function mapPartidoDetalle(
  partido: PartidoPolitico,
  candidatos: CandidatoEnEleccionRaw[],
  legisladores: (Legislador & { votos: VotoLegislador[] })[],
): PartidoDetalle {
  return {
    ...mapPartido(partido),
    candidatos: candidatos.map(mapCandidatoEnEleccion),
    legisladores: legisladores.map((l) => {
      const conteoVotos = { ...VOTOS_VACIO };
      for (const v of l.votos) conteoVotos[v.voto as VotoValor]++;
      return { legislador: mapLegislador(l), conteoVotos };
    }),
  };
}

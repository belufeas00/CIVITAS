import type {
  Legislador as LegisladorDto,
  LeyResumen as LeyResumenDto,
  TrayectoriaHito as TrayectoriaHitoDto,
  VotoValor as VotoValorDto,
} from "@civitas/shared";
import { Candidatura, Legislador, Ley, TrayectoriaPolitica, Votacion, VotoLegislador } from "@prisma/client";
import { presentarLey } from "../leyes/titulo-ley";

export function mapLegislador(l: Legislador): LegisladorDto {
  return {
    id: l.id,
    camara: l.camara,
    nombreCompleto: l.nombreCompleto,
    bloqueActual: l.bloqueActual,
    partidoOAlianza: l.partidoOAlianza,
    distrito: l.distrito,
    candidatoId: l.candidatoId,
  };
}

export function mapTrayectoriaHito(t: TrayectoriaPolitica): TrayectoriaHitoDto {
  return {
    id: t.id,
    orden: t.orden,
    periodoTexto: t.periodoTexto,
    fechaInicio: t.fechaInicio ? t.fechaInicio.toISOString() : null,
    fechaFin: t.fechaFin ? t.fechaFin.toISOString() : null,
    cargo: t.cargo,
    partido: t.partido,
    comoLlego: t.comoLlego,
    nivelFuente: t.nivelFuente,
    fuenteDescripcion: t.fuenteDescripcion,
    fuenteUrl: t.fuenteUrl,
    nota: t.nota,
  };
}

export function mapCandidatura(c: Candidatura) {
  return {
    id: c.id,
    anio: c.anio,
    cargo: c.cargo,
    camara: c.camara,
    distrito: c.distrito,
    agrupacion: c.agrupacion,
    subcategoria: c.subcategoria,
    posicion: c.posicion,
  };
}

export function mapVotacionResumen(v: Votacion) {
  return {
    id: v.id,
    camara: v.camara,
    actaIdOrigen: v.actaIdOrigen,
    fecha: v.fecha.toISOString(),
    titulo: v.titulo,
    resultado: v.resultado,
  };
}

export function mapVotoEnVotacion(
  v: VotoLegislador & {
    votacion: Votacion & {
      leyesVinculadas?: Ley[];
    };
  },
) {
  return {
    votacionId: v.votacionId,
    camara: v.votacion.camara,
    actaIdOrigen: v.votacion.actaIdOrigen,
    fecha: v.votacion.fecha.toISOString(),
    titulo: v.votacion.titulo,
    resultado: v.votacion.resultado,
    voto: v.voto as VotoValorDto,
    leyes: (v.votacion.leyesVinculadas ?? []).map((l) => ({
      id: l.id,
      numeroNorma: l.numeroNorma,
      titulo: presentarLey(l).titulo,
      votacionConfirmada: l.votacionSenadoConfirmada,
    })),
  };
}

export function armarHistorialBloques(votos: { fecha: Date; bloque: string | null }[]) {
  const periodos: { bloque: string; desde: string; hasta: string; votos: number }[] = [];
  for (const v of votos) {
    const bloque = v.bloque ?? "Sin bloque";
    const ultimo = periodos[periodos.length - 1];
    if (ultimo && ultimo.bloque === bloque) {
      ultimo.hasta = v.fecha.toISOString();
      ultimo.votos++;
    } else {
      periodos.push({ bloque, desde: v.fecha.toISOString(), hasta: v.fecha.toISOString(), votos: 1 });
    }
  }
  return periodos;
}

export function mapVotoDeLegisladorEnActa(v: VotoLegislador & { legislador: Legislador }) {
  return {
    legisladorId: v.legisladorId,
    nombreCompleto: v.legislador.nombreCompleto,
    bloqueAlVotar: v.bloqueAlVotar,
    distrito: v.legislador.distrito,
    voto: v.voto as VotoValorDto,
  };
}

function mapLeyResumen(l: Ley): LeyResumenDto {
  return {
    id: l.id,
    numeroNorma: l.numeroNorma,
    ...presentarLey(l),
    tituloResumido: l.tituloResumido,
    tituloSumario: l.tituloSumario,
    textoResumido: l.textoResumido,
    observaciones: l.observaciones,
    textoOriginalUrl: l.textoOriginalUrl,
    textoActualizadoUrl: l.textoActualizadoUrl,
    fechaSancion: l.fechaSancion ? l.fechaSancion.toISOString() : null,
    votacionConfirmada: l.votacionSenadoConfirmada,
  };
}

export function mapVotacionDetalle(
  votacion: Votacion & {
    votos: (VotoLegislador & { legislador: Legislador })[];
    leyesVinculadas: Ley[];
  },
) {
  return {
    id: votacion.id,
    camara: votacion.camara,
    actaIdOrigen: votacion.actaIdOrigen,
    fecha: votacion.fecha.toISOString(),
    hora: votacion.hora,
    titulo: votacion.titulo,
    resultado: votacion.resultado,
    tipoMayoria: votacion.tipoMayoria,
    votosAfirmativos: votacion.votosAfirmativos,
    votosNegativos: votacion.votosNegativos,
    abstenciones: votacion.abstenciones,
    ausentes: votacion.ausentes,
    leyesVinculadas: votacion.leyesVinculadas.map(mapLeyResumen),
    votos: votacion.votos.map(mapVotoDeLegisladorEnActa),
  };
}

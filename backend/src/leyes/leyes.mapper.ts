import type {
  ItemActividadLegislativa,
  Ley as LeyDto,
  LeyDetalle as LeyDetalleDto,
  ProyectoLegislativoDetalle,
  RelacionLey as RelacionLeyDto,
  VotacionConteo,
} from "@civitas/shared";
import {
  Ley,
  LeyModificacion,
  Legislador,
  ProyectoLegislativo,
  TramiteEvento,
  Votacion,
  VotoLegislador,
} from "@prisma/client";
import { mapVotacionDetalle } from "../legislatura/legislatura.mapper";
import { presentarLey, tituloDesdeExtracto } from "./titulo-ley";

export function mapLey(l: Ley): LeyDto {
  return {
    id: l.id,
    ...presentarLey(l),
    tipoNorma: l.tipoNorma,
    numeroNorma: l.numeroNorma,
    organismoOrigen: l.organismoOrigen,
    fechaSancion: l.fechaSancion ? l.fechaSancion.toISOString() : null,
    tituloResumido: l.tituloResumido,
    tituloSumario: l.tituloSumario,
  };
}

function mapRelacionLey(m: LeyModificacion): RelacionLeyDto {
  return {
    otraLeyId: m.otraLeyId,
    tipoNorma: m.otroTipoNorma,
    numeroNorma: m.otroNumeroNorma,
    organismoOrigen: m.otroOrganismoOrigen,
    fechaBoletin: m.otraFechaBoletin ? m.otraFechaBoletin.toISOString() : null,
    tituloResumido: m.otroTituloResumido,
    tituloSumario: m.otroTituloSumario,
  };
}

type LeyConVotacion = Ley & {
  votacionSenado:
    (Votacion & { votos: (VotoLegislador & { legislador: Legislador })[]; leyesVinculadas: Ley[] }) | null;
  modificaciones: LeyModificacion[];
};

export function mapLeyDetalle(l: LeyConVotacion): LeyDetalleDto {
  return {
    ...mapLey(l),
    claseNorma: l.claseNorma,
    numeroBoletin: l.numeroBoletin,
    fechaBoletin: l.fechaBoletin ? l.fechaBoletin.toISOString() : null,
    paginaBoletin: l.paginaBoletin,
    textoResumido: l.textoResumido,
    observaciones: l.observaciones,
    textoOriginalUrl: l.textoOriginalUrl,
    textoActualizadoUrl: l.textoActualizadoUrl,
    modificadaPorCount: l.modificadaPorCount,
    modificaACount: l.modificaACount,
    modificadaPor: l.modificaciones.filter((m) => m.tipo === "MODIFICADA_POR").map(mapRelacionLey),
    modificaA: l.modificaciones.filter((m) => m.tipo === "MODIFICA_A").map(mapRelacionLey),
    expedienteSenado: l.expedienteSenado,
    fechaSancionSenado: l.fechaSancionSenado ? l.fechaSancionSenado.toISOString() : null,
    extractoSenado: l.extractoSenado,
    votacionConfirmada: l.votacionSenadoConfirmada,
    votacionSenado: l.votacionSenado ? mapVotacionDetalle(l.votacionSenado) : null,
  };
}

export function mapVotacionConteo(v: Votacion): VotacionConteo {
  return {
    camara: v.camara,
    actaIdOrigen: v.actaIdOrigen,
    fecha: v.fecha.toISOString(),
    resultado: v.resultado,
    votosAfirmativos: v.votosAfirmativos,
    votosNegativos: v.votosNegativos,
    abstenciones: v.abstenciones,
    ausentes: v.ausentes,
  };
}

export function mapLeyComoActividad(l: Ley & { votacionSenado: Votacion | null }): ItemActividadLegislativa {
  return {
    tipo: "LEY",
    id: l.id,
    fecha: l.fechaSancion ? l.fechaSancion.toISOString() : null,
    ...presentarLey(l),
    descripcion: l.textoResumido,
    estado: "SANCIONADA",
    numeroLey: l.numeroNorma,
    expediente: l.expedienteSenado,
    votacion: l.votacionSenado ? mapVotacionConteo(l.votacionSenado) : null,
  };
}

export function mapProyectoComoActividad(
  p: ProyectoLegislativo & { eventos: TramiteEvento[] },
): ItemActividadLegislativa {
  const ultimo = p.eventos[p.eventos.length - 1];
  return {
    tipo: "PROYECTO",
    id: p.id,
    fecha: ultimo ? ultimo.fecha.toISOString() : null,
    titulo: (p.extracto && tituloDesdeExtracto(p.extracto)) ?? p.extracto ?? `Expediente ${p.expediente}`,
    resumen: null,
    descripcion: p.tipo,
    estado: p.estado as Exclude<ItemActividadLegislativa["estado"], "SANCIONADA">,
    numeroLey: null,
    expediente: p.expediente,
    votacion: null,
  };
}

export function mapProyectoDetalle(
  p: ProyectoLegislativo & { eventos: TramiteEvento[]; ley: Ley | null },
): ProyectoLegislativoDetalle {
  return {
    id: p.id,
    expediente: p.expediente,
    camaraOrigen: p.camaraOrigen,
    tipo: p.tipo,
    titulo: (p.extracto && tituloDesdeExtracto(p.extracto)) ?? p.extracto ?? `Expediente ${p.expediente}`,
    extracto: p.extracto,
    estado: p.estado,
    ley: p.ley ? mapLey(p.ley) : null,
    eventos: p.eventos.map((e) => ({
      camara: e.camara,
      fecha: e.fecha.toISOString(),
      resultado: e.resultado,
      comentario: e.comentario,
      nota: e.nota,
    })),
  };
}

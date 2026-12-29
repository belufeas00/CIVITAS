import type { ActividadPolitica as ActividadDto, CargoPublico as CargoDto, NivelFuente } from "@civitas/shared";
import { ActividadPolitica, CargoPublico, Eleccion, Organismo, ParticipanteActividad } from "@prisma/client";

const iso = (d: Date | null) => (d ? d.toISOString() : null);

export function mapCargo(c: CargoPublico & { organismo: Pick<Organismo, "nombre"> }): CargoDto {
  return {
    id: c.id,
    organismoId: c.organismoId,
    organismoNombre: c.organismo.nombre,
    cargo: c.cargo,
    personaNombre: c.personaNombre,
    legisladorId: c.legisladorId,
    desde: iso(c.desde),
    hasta: iso(c.hasta),
    normaDesignacion: c.normaDesignacion,
    nivelFuente: c.nivelFuente as NivelFuente,
    fuenteDescripcion: c.fuenteDescripcion,
    fuenteUrl: c.fuenteUrl,
  };
}

export const INCLUDE_ACTIVIDAD = {
  organismo: { select: { id: true, nombre: true } },
  eleccion: { select: { id: true, nombre: true } },
  participantes: true,
} as const;

export function mapActividad(
  a: ActividadPolitica & {
    organismo: Pick<Organismo, "id" | "nombre"> | null;
    eleccion: Pick<Eleccion, "id" | "nombre"> | null;
    participantes: ParticipanteActividad[];
  },
): ActividadDto {
  return {
    id: a.id,
    fecha: a.fecha.toISOString(),
    conHora: a.conHora,
    tipo: a.tipo,
    titulo: a.titulo,
    descripcion: a.descripcion,
    lugar: a.lugar,
    organismo: a.organismo,
    eleccion: a.eleccion,
    participantes: a.participantes.map((p) => ({
      personaNombre: p.personaNombre,
      legisladorId: p.legisladorId,
      candidatoId: p.candidatoId,
      rol: p.rol,
    })),
    nivelFuente: a.nivelFuente as NivelFuente,
    fuenteDescripcion: a.fuenteDescripcion,
    fuenteUrl: a.fuenteUrl,
  };
}

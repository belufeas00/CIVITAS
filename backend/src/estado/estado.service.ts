import { Injectable, NotFoundException } from "@nestjs/common";
import { PoderEstado, Prisma, TipoActividadPolitica } from "@prisma/client";
import type { NivelFuente, NodoOrganigrama } from "@civitas/shared";
import { PrismaService } from "../prisma/prisma.service";
import { INCLUDE_ACTIVIDAD, mapActividad, mapCargo } from "./estado.mapper";

const HORA = 60 * 60 * 1000;
const HORAS_UTC_ARGENTINA = 3;

export interface FiltrosActividad {
  tipo?: TipoActividadPolitica;
  legisladorId?: string;
  organismoId?: string;
  eleccionId?: string;
  candidatoId?: string;
  query?: string;
  desde?: string;
  hasta?: string;
}

@Injectable()
export class EstadoService {
  constructor(private readonly prisma: PrismaService) {}

  async organigrama(poder?: PoderEstado): Promise<NodoOrganigrama[]> {
    const ahora = new Date();
    const organismos = await this.prisma.organismo.findMany({
      where: { poder, OR: [{ vigenteHasta: null }, { vigenteHasta: { gte: ahora } }] },
      include: {
        cargos: {
          where: { OR: [{ hasta: null }, { hasta: { gte: ahora } }] },
          orderBy: [{ desde: "desc" }, { cargo: "asc" }],
        },
      },
      orderBy: [{ orden: "asc" }, { nombre: "asc" }],
    });

    const nodos = new Map<string, NodoOrganigrama>();
    for (const o of organismos) {
      nodos.set(o.id, {
        id: o.id,
        nombre: o.nombre,
        sigla: o.sigla,
        tipo: o.tipo,
        poder: o.poder,
        titulares: o.cargos.map((c) => ({
          cargo: c.cargo,
          personaNombre: c.personaNombre,
          legisladorId: c.legisladorId,
        })),
        hijos: [],
      });
    }
    const raices: NodoOrganigrama[] = [];
    for (const o of organismos) {
      const nodo = nodos.get(o.id)!;
      const padre = o.padreId ? nodos.get(o.padreId) : undefined;
      if (padre) padre.hijos.push(nodo);
      else raices.push(nodo);
    }
    return raices;
  }

  async obtenerOrganismo(id: string) {
    const o = await this.prisma.organismo.findUnique({
      where: { id },
      include: {
        padre: { select: { id: true, nombre: true } },
        hijos: { select: { id: true, nombre: true, tipo: true }, orderBy: [{ orden: "asc" }, { nombre: "asc" }] },
        cargos: {
          include: { organismo: { select: { nombre: true } } },
          orderBy: [{ hasta: { sort: "desc", nulls: "first" } }, { desde: "desc" }],
        },
        actividades: { include: INCLUDE_ACTIVIDAD, orderBy: { fecha: "desc" }, take: 20 },
      },
    });
    if (!o) throw new NotFoundException("Organismo no encontrado.");
    return {
      id: o.id,
      nombre: o.nombre,
      sigla: o.sigla,
      tipo: o.tipo,
      poder: o.poder,
      padre: o.padre,
      hijos: o.hijos,
      vigenteDesde: o.vigenteDesde?.toISOString() ?? null,
      vigenteHasta: o.vigenteHasta?.toISOString() ?? null,
      normaCreacion: o.normaCreacion,
      sitioWeb: o.sitioWeb,
      cargos: o.cargos.map(mapCargo),
      actividadesRecientes: o.actividades.map(mapActividad),
      nivelFuente: o.nivelFuente as NivelFuente,
      fuenteDescripcion: o.fuenteDescripcion,
      fuenteUrl: o.fuenteUrl,
    };
  }

  async obtenerActividad(id: string) {
    const actividad = await this.prisma.actividadPolitica.findUnique({ where: { id }, include: INCLUDE_ACTIVIDAD });
    if (!actividad) throw new NotFoundException("Evento no encontrado.");
    return mapActividad(actividad);
  }

  async contarActividadesPorDia(mes: string, filtros: FiltrosActividad): Promise<Record<string, number>> {
    const [anio, numeroDeMes] = mes.split("-").map(Number);
    const ultimoDia = new Date(Date.UTC(anio, numeroDeMes, 0)).toISOString().slice(0, 10);
    const actividades = await this.prisma.actividadPolitica.findMany({
      where: this.filtrarActividades({ ...filtros, desde: `${mes}-01`, hasta: ultimoDia }),
      select: { fecha: true, conHora: true },
    });
    const dias: Record<string, number> = {};
    for (const a of actividades) {
      const local = a.conHora ? new Date(a.fecha.getTime() - HORAS_UTC_ARGENTINA * HORA) : a.fecha;
      const dia = local.toISOString().slice(0, 10);
      dias[dia] = (dias[dia] ?? 0) + 1;
    }
    return dias;
  }

  private filtrarActividades(filtros: FiltrosActividad): Prisma.ActividadPoliticaWhereInput {
    const entre = (corrimiento: number) => ({
      gte: filtros.desde ? new Date(Date.parse(filtros.desde) + corrimiento) : undefined,
      lt: filtros.hasta ? new Date(Date.parse(filtros.hasta) + 24 * HORA + corrimiento) : undefined,
    });
    return {
      AND:
        filtros.desde || filtros.hasta
          ? {
              OR: [
                { conHora: false, fecha: entre(0) },
                { conHora: true, fecha: entre(HORAS_UTC_ARGENTINA * HORA) },
              ],
            }
          : undefined,
      tipo: filtros.tipo,
      organismoId: filtros.organismoId,
      eleccionId: filtros.eleccionId,
      participantes:
        filtros.legisladorId || filtros.candidatoId
          ? { some: { legisladorId: filtros.legisladorId, candidatoId: filtros.candidatoId } }
          : undefined,
      OR: filtros.query
        ? [
            { titulo: { contains: filtros.query, mode: "insensitive" } },
            { descripcion: { contains: filtros.query, mode: "insensitive" } },
            { participantes: { some: { personaNombre: { contains: filtros.query, mode: "insensitive" } } } },
          ]
        : undefined,
    };
  }

  async listarActividades(filtros: FiltrosActividad, pagina: number, porPagina: number) {
    const where = this.filtrarActividades(filtros);
    const [actividades, total] = await Promise.all([
      this.prisma.actividadPolitica.findMany({
        where,
        include: INCLUDE_ACTIVIDAD,
        orderBy: { fecha: "desc" },
        skip: (pagina - 1) * porPagina,
        take: porPagina,
      }),
      this.prisma.actividadPolitica.count({ where }),
    ]);
    return { actividades: actividades.map(mapActividad), pagina, porPagina, total };
  }
}

import type { ComposicionAnual } from "@civitas/shared";
import { Injectable, NotFoundException } from "@nestjs/common";
import { Camara } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import {
  armarHistorialBloques,
  mapCandidatura,
  mapLegislador,
  mapTrayectoriaHito,
  mapVotacionDetalle,
  mapVotacionResumen,
  mapVotoEnVotacion,
} from "./legislatura.mapper";
import { mapCandidato } from "../elecciones/elecciones.mapper";
import { INCLUDE_ACTIVIDAD, mapActividad, mapCargo } from "../estado/estado.mapper";

@Injectable()
export class LegislaturaService {
  constructor(private readonly prisma: PrismaService) {}

  async listarLegisladores(filtros: { camara?: Camara; bloque?: string; distrito?: string; vigente?: boolean }) {
    const legisladores = await this.prisma.legislador.findMany({
      where: {
        camara: filtros.camara,
        bloqueActual: filtros.bloque ? { contains: filtros.bloque, mode: "insensitive" } : undefined,
        distrito: filtros.distrito ? { contains: filtros.distrito, mode: "insensitive" } : undefined,
        mandatoHasta: filtros.vigente ? { gte: new Date() } : undefined,
      },
      orderBy: { nombreCompleto: "asc" },
    });
    return legisladores.map(mapLegislador);
  }

  async obtenerLegislador(id: string, pagina: number, porPagina: number, soloLeyes = false) {
    const legislador = await this.prisma.legislador.findUnique({
      where: { id },
      include: { candidato: { include: { partido: true } } },
    });
    if (!legislador) throw new NotFoundException("Legislador no encontrado.");

    const filtroHistorial = {
      legisladorId: id,
      votacion: soloLeyes ? { leyesVinculadas: { some: {} } } : undefined,
    };
    const [
      historial,
      total,
      candidaturas,
      trayectoria,
      bloquesOficialismo,
      votosCronologicos,
      conteoPorVoto,
      totalVotosEnLeyes,
      cargosPublicos,
      actividades,
    ] = await Promise.all([
      this.prisma.votoLegislador.findMany({
        where: filtroHistorial,
        include: {
          votacion: { include: { leyesVinculadas: true } },
        },
        orderBy: { votacion: { fecha: "desc" } },
        skip: (pagina - 1) * porPagina,
        take: porPagina,
      }),
      this.prisma.votoLegislador.count({ where: filtroHistorial }),
      this.prisma.candidatura.findMany({ where: { legisladorId: id }, orderBy: { anio: "desc" } }),
      this.prisma.trayectoriaPolitica.findMany({ where: { legisladorId: id }, orderBy: { orden: "asc" } }),
      this.obtenerBloquesOficialismo(),
      this.prisma.votoLegislador.findMany({
        where: { legisladorId: id },
        select: { bloqueAlVotar: true, votacion: { select: { fecha: true } } },
        orderBy: { votacion: { fecha: "asc" } },
      }),
      this.prisma.votoLegislador.groupBy({ by: ["voto"], where: { legisladorId: id }, _count: true }),
      this.prisma.votoLegislador.count({
        where: { legisladorId: id, votacion: { leyesVinculadas: { some: {} } } },
      }),
      this.prisma.cargoPublico.findMany({
        where: { legisladorId: id },
        include: { organismo: { select: { nombre: true } } },
        orderBy: { desde: "desc" },
      }),
      this.prisma.actividadPolitica.findMany({
        where: { participantes: { some: { legisladorId: id } } },
        include: INCLUDE_ACTIVIDAD,
        orderBy: { fecha: "desc" },
        take: 10,
      }),
    ]);

    const resumenVotos = { AFIRMATIVO: 0, NEGATIVO: 0, ABSTENCION: 0, AUSENTE: 0 };
    for (const g of conteoPorVoto) resumenVotos[g.voto] = g._count;

    return {
      legislador: mapLegislador(legislador),
      esOficialismo: !!legislador.bloqueActual && bloquesOficialismo.includes(legislador.bloqueActual.toLowerCase()),
      candidato: legislador.candidato ? mapCandidato({ ...legislador.candidato, legislador }) : null,
      trayectoria: trayectoria.map(mapTrayectoriaHito),
      historial: historial.map(mapVotoEnVotacion),
      candidaturas: candidaturas.map(mapCandidatura),
      historialBloques: armarHistorialBloques(
        votosCronologicos.map((v) => ({ fecha: v.votacion.fecha, bloque: v.bloqueAlVotar })),
      ),
      resumenVotos,
      totalVotosEnLeyes,
      cargosPublicos: cargosPublicos.map(mapCargo),
      actividadesRecientes: actividades.map(mapActividad),
      pagina,
      porPagina,
      total,
    };
  }

  private async obtenerBloquesOficialismo(): Promise<string[]> {
    const eleccion = await this.prisma.eleccion.findFirst({
      where: { tipo: "PRESIDENCIAL", fecha: { lt: new Date() } },
      orderBy: { fecha: "desc" },
    });
    if (!eleccion) return [];

    const ganador = await this.prisma.candidatoEleccion.findFirst({
      where: { eleccionId: eleccion.id, ganador: true },
      include: { candidato: { include: { partido: true } } },
    });
    return ganador?.candidato.partido.bloques.map((b) => b.toLowerCase()) ?? [];
  }

  async listarVotaciones(camara: Camara, anio?: number, conLey?: boolean) {
    const votaciones = await this.prisma.votacion.findMany({
      where: {
        camara,
        fecha: anio ? { gte: new Date(`${anio}-01-01`), lt: new Date(`${anio + 1}-01-01`) } : undefined,
        leyesVinculadas: conLey === true ? { some: {} } : conLey === false ? { none: {} } : undefined,
      },
      orderBy: { fecha: "desc" },
    });
    return votaciones.map(mapVotacionResumen);
  }

  async obtenerComposicion(camara: Camara, anio: number): Promise<ComposicionAnual | null> {
    const where = { camara, fecha: { gte: new Date(`${anio}-01-01`), lt: new Date(`${anio + 1}-01-01`) } };
    const [totales, ultimas] = await Promise.all([
      this.prisma.votacion.aggregate({
        where,
        _count: true,
        _sum: { votosAfirmativos: true, votosNegativos: true, abstenciones: true, ausentes: true },
      }),
      this.prisma.votacion.findMany({
        where,
        orderBy: [{ fecha: "desc" }, { hora: { sort: "desc", nulls: "last" } }],
        take: 20,
        select: { id: true, fecha: true, _count: { select: { votos: true } } },
      }),
    ]);
    const maximo = Math.max(0, ...ultimas.map((v) => v._count.votos));
    const acta = ultimas.find((v) => v._count.votos > 0 && v._count.votos >= maximo * 0.9);
    if (!acta) return null;
    const votos = await this.prisma.votoLegislador.findMany({
      where: { votacionId: acta.id },
      select: { bloqueAlVotar: true, legislador: { select: { id: true, nombreCompleto: true, distrito: true } } },
      orderBy: { legislador: { nombreCompleto: "asc" } },
    });
    return {
      fecha: acta.fecha.toISOString(),
      integrantes: votos.map((v) => ({ ...v.legislador, bloqueActual: v.bloqueAlVotar })),
      votaciones: totales._count,
      conteo: {
        AFIRMATIVO: totales._sum.votosAfirmativos ?? 0,
        NEGATIVO: totales._sum.votosNegativos ?? 0,
        ABSTENCION: totales._sum.abstenciones ?? 0,
        AUSENTE: totales._sum.ausentes ?? 0,
      },
    };
  }

  async obtenerVotacion(camara: Camara, actaIdOrigen: string) {
    const votacion = await this.prisma.votacion.findUnique({
      where: { camara_actaIdOrigen: { camara, actaIdOrigen } },
      include: {
        votos: { include: { legislador: true }, orderBy: { legislador: { nombreCompleto: "asc" } } },
        leyesVinculadas: true,
      },
    });
    if (!votacion) throw new NotFoundException("Votación no encontrada.");
    return mapVotacionDetalle(votacion);
  }
}

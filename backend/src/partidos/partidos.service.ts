import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { GANADORES_PRESIDENCIALES, partidoOficialistaEnFecha } from "../elecciones/gobiernos-historicos.lib";
import { compararCandidaturas, resolverPartidoPorAgrupacion } from "./agrupaciones-electorales.util";
import { mapCandidaturaResumen, mapPartido, mapPartidoDetalle } from "./partidos.mapper";

@Injectable()
export class PartidosService {
  constructor(private readonly prisma: PrismaService) {}

  async listar() {
    const partidos = await this.prisma.partidoPolitico.findMany({ orderBy: { nombre: "asc" } });
    return partidos.map(mapPartido);
  }

  async obtener(id: string) {
    const partido = await this.prisma.partidoPolitico.findUnique({ where: { id } });
    if (!partido) throw new NotFoundException("Partido no encontrado.");

    const [candidatos, legisladores] = await Promise.all([
      this.prisma.candidatoEleccion.findMany({
        where: { candidato: { partidoId: id } },
        include: { candidato: { include: { partido: true, legislador: true } }, cargo: true },
      }),
      partido.bloques.length > 0
        ? this.prisma.legislador.findMany({
            where: {
              bloqueActual: { in: partido.bloques, mode: "insensitive" },
              mandatoHasta: { gte: new Date() },
            },
            include: { votos: true },
            orderBy: { nombreCompleto: "asc" },
          })
        : Promise.resolve([]),
    ]);

    return mapPartidoDetalle(partido, candidatos, legisladores);
  }

  async obtenerListaElectoralCompleta(id: string) {
    const partido = await this.prisma.partidoPolitico.findUnique({ where: { id } });
    if (!partido) throw new NotFoundException("Partido no encontrado.");

    const [candidaturas, elecciones] = await Promise.all([
      this.prisma.candidatura.findMany(),
      this.prisma.eleccion.findMany({ where: { tipo: { in: ["PRESIDENCIAL", "LEGISLATIVA"] } } }),
    ]);
    const propias = candidaturas.filter((c) => resolverPartidoPorAgrupacion(c.agrupacion) === partido.nombre);
    const eleccionPorAnio = new Map(elecciones.map((e) => [e.anio, e]));

    const porAnio = new Map<number, typeof propias>();
    for (const c of propias) {
      if (!porAnio.has(c.anio)) porAnio.set(c.anio, []);
      porAnio.get(c.anio)!.push(c);
    }

    return [...porAnio.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([anio, lista]) => {
        const eleccion = eleccionPorAnio.get(anio);
        const ganador = GANADORES_PRESIDENCIALES[anio];
        return {
          anio,
          tipo: eleccion?.tipo ?? "LEGISLATIVA",
          fecha: (eleccion?.fecha ?? new Date()).toISOString(),
          candidaturas: lista.slice().sort(compararCandidaturas).map(mapCandidaturaResumen),
          ganoPresidencia: ganador?.partido === partido.nombre,
          esOficialismo: eleccion ? partidoOficialistaEnFecha(eleccion.fecha) === partido.nombre : false,
        };
      });
  }
}

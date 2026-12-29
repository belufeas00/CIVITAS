import { Injectable, NotFoundException } from "@nestjs/common";
import { Candidatura, PartidoPolitico, TipoEleccion } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { compararCandidaturas, resolverPartidoPorAgrupacion } from "../partidos/agrupaciones-electorales.util";
import {
  mapCandidatoEnEleccion,
  mapCandidaturasPorDistrito,
  mapCandidaturasPorEleccion,
  mapEleccion,
} from "./elecciones.mapper";

function agruparPorAgrupacion(candidaturas: Candidatura[], partidoPorNombre: Map<string, PartidoPolitico>) {
  const grupos = new Map<string, { nombre: string; partido: PartidoPolitico | null; candidaturas: Candidatura[] }>();
  for (const c of candidaturas) {
    const nombreConocido = resolverPartidoPorAgrupacion(c.agrupacion ?? "");
    const clave = nombreConocido ?? c.agrupacion ?? "(sin agrupación)";
    if (!grupos.has(clave)) {
      grupos.set(clave, {
        nombre: nombreConocido ?? c.agrupacion ?? "(sin agrupación)",
        partido: nombreConocido ? (partidoPorNombre.get(nombreConocido) ?? null) : null,
        candidaturas: [],
      });
    }
    grupos.get(clave)!.candidaturas.push(c);
  }
  return [...grupos.values()]
    .map((g) => ({ ...g, candidaturas: g.candidaturas.slice().sort(compararCandidaturas) }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export interface FiltroElecciones {
  pais?: string;
  anio?: number;
  tipo?: TipoEleccion;
}

@Injectable()
export class EleccionesService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(filtro: FiltroElecciones) {
    const [elecciones, partidos] = await Promise.all([
      this.prisma.eleccion.findMany({
        where: {
          activa: true,
          pais: filtro.pais ? { equals: filtro.pais, mode: "insensitive" } : undefined,
          anio: filtro.anio,
          tipo: filtro.tipo,
        },
        orderBy: { fecha: "desc" },
        include: { _count: { select: { candidatos: true } } },
      }),
      this.prisma.partidoPolitico.findMany(),
    ]);
    const partidoPorNombre = new Map(partidos.map((p) => [p.nombre, p]));
    return elecciones.map((e) => mapEleccion(e, partidoPorNombre));
  }

  async obtener(id: string) {
    const [eleccion, partidos] = await Promise.all([
      this.prisma.eleccion.findUnique({ where: { id }, include: { _count: { select: { candidatos: true } } } }),
      this.prisma.partidoPolitico.findMany(),
    ]);
    if (!eleccion) throw new NotFoundException("Elección no encontrada.");
    const partidoPorNombre = new Map(partidos.map((p) => [p.nombre, p]));
    return mapEleccion(eleccion, partidoPorNombre);
  }

  async listarCandidatos(eleccionId: string) {
    const eleccion = await this.prisma.eleccion.findUnique({ where: { id: eleccionId } });
    if (!eleccion) throw new NotFoundException("Elección no encontrada.");

    const relaciones = await this.prisma.candidatoEleccion.findMany({
      where: { eleccionId },
      include: { candidato: { include: { partido: true, legislador: true } }, cargo: true },
    });
    return relaciones.map(mapCandidatoEnEleccion);
  }

  async listarCandidaturasPorPartido(eleccionId: string) {
    const eleccion = await this.prisma.eleccion.findUnique({ where: { id: eleccionId } });
    if (!eleccion) throw new NotFoundException("Elección no encontrada.");

    if (eleccion.tipo !== "PRESIDENCIAL" && eleccion.tipo !== "LEGISLATIVA") {
      return mapCandidaturasPorEleccion(eleccion, []);
    }

    const [candidaturas, partidos] = await Promise.all([
      this.prisma.candidatura.findMany({
        where: {
          anio: eleccion.anio,
          cargo: eleccion.tipo === "PRESIDENCIAL" ? "PRESIDENTE Y VICEPRESIDENTE" : undefined,
        },
      }),
      this.prisma.partidoPolitico.findMany(),
    ]);
    const partidoPorNombre = new Map(partidos.map((p) => [p.nombre, p]));

    const gruposOrdenados = agruparPorAgrupacion(candidaturas, partidoPorNombre);
    return mapCandidaturasPorEleccion(eleccion, gruposOrdenados);
  }

  async listarCandidaturasPorDistrito(eleccionId: string) {
    const eleccion = await this.prisma.eleccion.findUnique({ where: { id: eleccionId } });
    if (!eleccion) throw new NotFoundException("Elección no encontrada.");

    const [candidaturas, partidos] = await Promise.all([
      this.prisma.candidatura.findMany({ where: { anio: eleccion.anio } }),
      this.prisma.partidoPolitico.findMany(),
    ]);
    const partidoPorNombre = new Map(partidos.map((p) => [p.nombre, p]));

    const porDistrito = new Map<string, Candidatura[]>();
    for (const c of candidaturas) {
      const distrito = c.distrito || "(sin distrito)";
      if (!porDistrito.has(distrito)) porDistrito.set(distrito, []);
      porDistrito.get(distrito)!.push(c);
    }

    const distritosOrdenados = [...porDistrito.entries()]
      .map(([distrito, lista]) => ({ distrito, agrupaciones: agruparPorAgrupacion(lista, partidoPorNombre) }))
      .sort((a, b) => a.distrito.localeCompare(b.distrito));

    return mapCandidaturasPorDistrito(eleccion, distritosOrdenados);
  }
}

import { coincide, palabrasBuscadas, type ItemActividadLegislativa } from "@civitas/shared";
import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { idReciente, leyDesdeReciente, numerosConocidos } from "./buscar-leyes";
import { LEYES_RECIENTES } from "./leyes-conocidas";
import { mapLeyComoActividad, mapLeyDetalle, mapProyectoComoActividad, mapProyectoDetalle } from "./leyes.mapper";

export interface FiltrosActividad {
  tipo?: "LEY" | "PROYECTO";
  query?: string;
  anio?: number;
}

const PAGINA_MAXIMA_ACTIVIDAD = 100;

@Injectable()
export class LeyesService {
  constructor(private readonly prisma: PrismaService) {}

  async listarActividad(filtros: FiltrosActividad, pagina: number, porPagina: number) {
    pagina = Math.min(pagina, PAGINA_MAXIMA_ACTIVIDAD);
    const palabras = palabrasBuscadas(filtros.query ?? "");
    const incluirLeyes = filtros.tipo !== "PROYECTO";
    const incluirProyectos = filtros.tipo !== "LEY";

    const [leyes, recientes, proyectos, ultima] = await Promise.all([
      incluirLeyes ? this.buscarLeyes(palabras, filtros.anio, pagina * porPagina) : { items: [], total: 0 },
      incluirLeyes ? this.leyesRecientes() : [],
      incluirProyectos
        ? this.prisma.proyectoLegislativo.findMany({
            where: { estado: { not: "SANCIONADO" } },
            include: { eventos: { orderBy: { fecha: "asc" } } },
          })
        : [],
      this.prisma.ley.findFirst({
        where: { tipoNorma: "Ley", fechaSancion: { not: null } },
        orderBy: [{ fechaSancion: "desc" }, { numeroNorma: "desc" }],
        select: { numeroNorma: true, fechaSancion: true },
      }),
    ]);

    const extras = [
      ...recientes.map((l) => ({ item: mapLeyComoActividad(l), texto: `${l.numeroNorma} ${l.extractoSenado}` })),
      ...proyectos.map((p) => ({ item: mapProyectoComoActividad(p), texto: `${p.expediente} ${p.extracto ?? ""}` })),
    ]
      .filter(({ item }) => !filtros.anio || item.fecha?.startsWith(String(filtros.anio)))
      .filter(({ item, texto }) => coincide(`${texto} ${item.titulo} ${item.resumen ?? ""}`, palabras))
      .map(({ item }) => item);

    const conocidas = new Set(numerosConocidos(palabras));
    const prioridad = (i: ItemActividadLegislativa) => (i.numeroLey && conocidas.has(i.numeroLey) ? 1 : 0);
    const items = [...leyes.items.map(mapLeyComoActividad), ...extras]
      .sort((a, b) => prioridad(b) - prioridad(a) || (b.fecha ?? "").localeCompare(a.fecha ?? ""))
      .slice((pagina - 1) * porPagina, pagina * porPagina);

    return {
      items,
      pagina,
      porPagina,
      total: leyes.total + extras.length,
      catalogo: ultima ? { numeroLey: ultima.numeroNorma, fecha: ultima.fechaSancion!.toISOString() } : null,
    };
  }

  private async buscarLeyes(palabras: string[], anio: number | undefined, cantidad: number) {
    const conocidas = numerosConocidos(palabras);
    const texto = Prisma.sql`translate(upper(concat_ws(' ', "numeroNorma", "tituloSumario", "tituloResumido", "extractoSenado", "textoResumido")), 'ÁÉÍÓÚÜ', 'AEIOUU')`;
    const condiciones = [Prisma.sql`"tipoNorma" = 'Ley'`, Prisma.sql`"fechaSancion" is not null`];
    if (anio) {
      const desde = new Date(Date.UTC(anio, 0, 1));
      const hasta = new Date(Date.UTC(anio + 1, 0, 1));
      condiciones.push(Prisma.sql`"fechaSancion" >= ${desde} and "fechaSancion" < ${hasta}`);
    }
    if (palabras.length > 0) {
      const todas = Prisma.join(
        palabras.map((p) => Prisma.sql`${texto} ~ ${`\\m${p}`}`),
        " and ",
      );
      condiciones.push(Prisma.sql`("numeroNorma" = any(${conocidas}) or (${todas}))`);
    }
    const donde = Prisma.join(condiciones, " and ");
    const [ids, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<{ id: string }[]>`
        select id from "Ley" where ${donde}
        order by ("numeroNorma" = any(${conocidas})) desc, "fechaSancion" desc limit ${cantidad}`,
      this.prisma.$queryRaw<{ total: number }[]>`select count(*)::int as total from "Ley" where ${donde}`,
    ]);
    const items = await this.prisma.ley.findMany({
      where: { id: { in: ids.map((i) => i.id) } },
      include: { votacionSenado: true },
    });
    return { items, total };
  }

  private async leyesRecientes() {
    const publicadas = await this.prisma.ley.findMany({
      where: { tipoNorma: "Ley", numeroNorma: { in: LEYES_RECIENTES.map((l) => l.numero) } },
      select: { numeroNorma: true },
    });
    return LEYES_RECIENTES.filter((l) => !publicadas.some((p) => p.numeroNorma === l.numero)).map(leyDesdeReciente);
  }

  async obtenerProyecto(id: string) {
    const proyecto = await this.prisma.proyectoLegislativo.findUnique({
      where: { id },
      include: { eventos: { orderBy: { fecha: "asc" } }, ley: true },
    });
    if (!proyecto) throw new NotFoundException("Proyecto no encontrado.");
    return mapProyectoDetalle(proyecto);
  }

  async obtener(id: string) {
    const reciente = LEYES_RECIENTES.find((l) => idReciente(l.numero) === id);
    const ley = await this.prisma.ley.findFirst({
      where: reciente ? { tipoNorma: "Ley", numeroNorma: reciente.numero } : { id },
      include: {
        votacionSenado: {
          include: {
            votos: { include: { legislador: true }, orderBy: { legislador: { nombreCompleto: "asc" } } },
            leyesVinculadas: true,
          },
        },
        modificaciones: { orderBy: { otraFechaBoletin: "desc" } },
      },
    });
    if (!ley && reciente) return mapLeyDetalle({ ...leyDesdeReciente(reciente), modificaciones: [] });
    if (!ley) throw new NotFoundException("Ley no encontrada.");
    return mapLeyDetalle(ley);
  }
}

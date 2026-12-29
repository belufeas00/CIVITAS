import { Controller, Get } from "@nestjs/common";
import { TipoActividadPolitica } from "@prisma/client";
import { Public } from "../auth/public.decorator";
import { PrismaService } from "../prisma/prisma.service";
import { diaArgentino } from "../common/hora-argentina";
import { armarPortada } from "./portada.lib";

const MAX_NOTICIAS = 30;

@Controller("portada")
export class PortadaController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  async obtener() {
    const ahora = new Date();
    const sesion = await this.prisma.actividadPolitica.findFirst({
      where: {
        tipo: TipoActividadPolitica.SESION_LEGISLATIVA,
        fecha: { gte: ahora },
        NOT: ["Suspendida:", "Cancelada:", "Postergada:"].map((e) => ({ titulo: { startsWith: e } })),
      },
      orderBy: { fecha: "asc" },
    });
    const hoy = new Date(`${diaArgentino(ahora)}T00:00:00Z`);
    const noticias = await this.prisma.noticia.findMany({
      where: { publicada: true, fecha: { lte: hoy }, OR: [{ hasta: null }, { hasta: { gte: hoy } }] },
      orderBy: [{ fecha: "desc" }, { creadaEn: "desc" }],
      take: MAX_NOTICIAS,
    });
    return armarPortada(ahora, sesion, noticias);
  }
}

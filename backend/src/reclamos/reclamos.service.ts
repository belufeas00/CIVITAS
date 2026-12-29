import type { Reclamo, ReclamoAdmin } from "@civitas/shared";
import { ConflictException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import type { Reclamo as ReclamoGuardado } from "@prisma/client";
import { notificarReclamoNuevo, notificarReclamoRespondido } from "../notificaciones/notificaciones.lib";
import { PrismaService } from "../prisma/prisma.service";
import type { CrearReclamoDto } from "./reclamos.dto";

const MAXIMO_LISTADO = 100;

const mapReclamo = (r: ReclamoGuardado): Reclamo => ({
  id: r.id,
  tipo: r.tipo,
  asunto: r.asunto,
  mensaje: r.mensaje,
  creadoEn: r.creadoEn.toISOString(),
  respuesta: r.respuesta,
  respondidoEn: r.respondidoEn?.toISOString() ?? null,
});

@Injectable()
export class ReclamosService {
  private readonly logger = new Logger(ReclamosService.name);

  constructor(private readonly prisma: PrismaService) {}

  async crear(usuarioId: string, { tipo, asunto, mensaje }: CrearReclamoDto): Promise<Reclamo> {
    const reclamo = await this.prisma.reclamo.create({ data: { usuarioId, tipo, asunto, mensaje } });
    await this.avisar(notificarReclamoNuevo(this.prisma, reclamo));
    return mapReclamo(reclamo);
  }

  async listarMios(usuarioId: string): Promise<Reclamo[]> {
    const reclamos = await this.prisma.reclamo.findMany({
      where: { usuarioId },
      orderBy: { creadoEn: "desc" },
      take: MAXIMO_LISTADO,
    });
    return reclamos.map(mapReclamo);
  }

  async listarTodos(respondidos: boolean): Promise<ReclamoAdmin[]> {
    const reclamos = await this.prisma.reclamo.findMany({
      where: { respondidoEn: respondidos ? { not: null } : null },
      include: { usuario: { select: { nombre: true, apellido: true } } },
      orderBy: respondidos ? { respondidoEn: "desc" } : { creadoEn: "asc" },
      take: MAXIMO_LISTADO,
    });
    return reclamos.map((r) => ({
      ...mapReclamo(r),
      autor: [r.usuario.nombre, r.usuario.apellido].filter(Boolean).join(" "),
    }));
  }

  async responder(id: string, respuesta: string) {
    const { count } = await this.prisma.reclamo.updateMany({
      where: { id, respondidoEn: null },
      data: { respuesta, respondidoEn: new Date() },
    });
    const reclamo = await this.prisma.reclamo.findUnique({ where: { id } });
    if (!reclamo) throw new NotFoundException("Mensaje no encontrado.");
    if (count === 0) throw new ConflictException("Este mensaje ya fue respondido.");
    await this.avisar(notificarReclamoRespondido(this.prisma, reclamo));
  }

  private async avisar(aviso: Promise<unknown>) {
    await aviso.catch((e) => this.logger.error(`No se pudo avisar: ${(e as Error).message}`));
  }
}

import { BadRequestException, Injectable } from "@nestjs/common";
import type { EnlaceNotificacion, ListaNotificacionesResultado } from "@civitas/shared";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class NotificacionesService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(usuarioId: string, pagina: number, porPagina: number): Promise<ListaNotificacionesResultado> {
    const [notificaciones, total, noLeidas] = await Promise.all([
      this.prisma.notificacion.findMany({
        where: { usuarioId },
        orderBy: { creadaEn: "desc" },
        skip: (pagina - 1) * porPagina,
        take: porPagina,
      }),
      this.prisma.notificacion.count({ where: { usuarioId } }),
      this.prisma.notificacion.count({ where: { usuarioId, leida: false } }),
    ]);
    return {
      notificaciones: notificaciones.map((n) => ({
        id: n.id,
        tipo: n.tipo,
        titulo: n.titulo,
        cuerpo: n.cuerpo,
        enlace: (n.enlace as EnlaceNotificacion | null) ?? null,
        leida: n.leida,
        creadaEn: n.creadaEn.toISOString(),
      })),
      noLeidas,
      pagina,
      porPagina,
      total,
    };
  }

  async contarNoLeidas(usuarioId: string) {
    return { noLeidas: await this.prisma.notificacion.count({ where: { usuarioId, leida: false } }) };
  }

  async marcarLeida(usuarioId: string, id: string) {
    await this.prisma.notificacion.updateMany({ where: { id, usuarioId }, data: { leida: true } });
  }

  async marcarTodasLeidas(usuarioId: string) {
    await this.prisma.notificacion.updateMany({ where: { usuarioId, leida: false }, data: { leida: true } });
  }

  async registrarDispositivo(usuarioId: string, token?: string, plataforma?: string) {
    if (!token || !/^Expo(nent)?PushToken\[.+\]$/.test(token)) {
      throw new BadRequestException("Token de Expo Push inválido.");
    }
    await this.prisma.dispositivoPush.upsert({
      where: { token },
      update: { usuarioId, plataforma: plataforma ?? null },
      create: { usuarioId, token, plataforma: plataforma ?? null },
    });
  }

  async darDeBajaDispositivo(usuarioId: string, token?: string) {
    if (!token) return;
    await this.prisma.dispositivoPush.deleteMany({ where: { token, usuarioId } });
  }
}

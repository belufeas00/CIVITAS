import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { HORA_ARGENTINA } from "../common/hora-argentina";
import { PrismaService } from "../prisma/prisma.service";
import { notificarCalendarioElectoral } from "./notificaciones.lib";

@Injectable()
export class NotificacionesScheduler {
  private readonly logger = new Logger(NotificacionesScheduler.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron("0 9 * * *", HORA_ARGENTINA)
  async recordarElecciones() {
    try {
      const creadas = await notificarCalendarioElectoral(this.prisma, new Date(), (m) => this.logger.log(m));
      this.logger.log(`Recordatorios de calendario electoral: ${creadas} notificaciones nuevas.`);
    } catch (error) {
      this.logger.error("Falló el envío de recordatorios del calendario electoral.", error as Error);
    }
  }
}

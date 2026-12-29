import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { HORA_ARGENTINA } from "../common/hora-argentina";
import { PrismaService } from "../prisma/prisma.service";
import { destinoDelCron } from "../cambios/cola-cambios.lib";
import { ejecutarImportadoresProgramados } from "../cambios/importadores";

@Injectable()
export class LegislaturaImportScheduler {
  private readonly logger = new Logger(LegislaturaImportScheduler.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM, HORA_ARGENTINA)
  async importarDiariamente() {
    await ejecutarImportadoresProgramados(
      this.prisma,
      "diaria",
      destinoDelCron(),
      (mensaje) => this.logger.log(mensaje),
      (mensaje, error) => this.logger.error(mensaje, error),
    );
  }
}

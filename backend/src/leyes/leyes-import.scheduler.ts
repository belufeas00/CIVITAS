import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { HORA_ARGENTINA } from "../common/hora-argentina";
import { PrismaService } from "../prisma/prisma.service";
import { destinoDelCron } from "../cambios/cola-cambios.lib";
import { ejecutarImportadoresProgramados } from "../cambios/importadores";

@Injectable()
export class LeyesImportScheduler {
  private readonly logger = new Logger(LeyesImportScheduler.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron("0 4 * * 0", HORA_ARGENTINA)
  async importarSemanalmente() {
    await ejecutarImportadoresProgramados(
      this.prisma,
      "semanal",
      destinoDelCron(),
      (mensaje) => this.logger.log(mensaje),
      (mensaje, error) => this.logger.error(mensaje, error),
    );
  }
}

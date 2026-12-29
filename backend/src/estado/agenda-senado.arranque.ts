import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { ejecutarImportador, IMPORTADORES } from "../cambios/importadores";
import { PrismaService } from "../prisma/prisma.service";
import { FUENTE_AGENDA_SENADO } from "./importar-agenda-senado.lib";

const UN_DIA_MS = 86_400_000;

@Injectable()
export class AgendaSenadoArranque implements OnApplicationBootstrap {
  private readonly logger = new Logger(AgendaSenadoArranque.name);

  constructor(private readonly prisma: PrismaService) {}

  onApplicationBootstrap() {
    if (process.env.NODE_ENV === "test") return;
    void this.ponerAlDia().catch((error: Error) => this.logger.error("No se pudo revisar la agenda.", error.stack));
  }

  private async ponerAlDia() {
    const estado = await this.prisma.fuenteEstado.findUnique({ where: { fuente: FUENTE_AGENDA_SENADO } });
    if (estado && Date.now() - estado.ultimaEjecucionEn.getTime() < UN_DIA_MS) return;
    const importador = IMPORTADORES.find((i) => i.id === FUENTE_AGENDA_SENADO)!;
    await ejecutarImportador(
      this.prisma,
      importador,
      "directo",
      (mensaje) => this.logger.log(mensaje),
      (mensaje, error) => this.logger.error(mensaje, error.stack),
    );
  }
}

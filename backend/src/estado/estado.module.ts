import { Module } from "@nestjs/common";
import { AgendaSenadoArranque } from "./agenda-senado.arranque";
import { EstadoController } from "./estado.controller";
import { EstadoService } from "./estado.service";

@Module({
  controllers: [EstadoController],
  providers: [EstadoService, AgendaSenadoArranque],
})
export class EstadoModule {}

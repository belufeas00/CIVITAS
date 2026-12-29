import { Module } from "@nestjs/common";
import { ComparadorController } from "./comparador.controller";
import { ComparadorService } from "./comparador.service";

@Module({
  controllers: [ComparadorController],
  providers: [ComparadorService],
})
export class ComparadorModule {}

import { Module } from "@nestjs/common";
import { PortadaController } from "./portada.controller";

@Module({ controllers: [PortadaController] })
export class PortadaModule {}

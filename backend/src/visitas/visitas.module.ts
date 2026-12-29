import { Module } from "@nestjs/common";
import { VisitasController } from "./visitas.controller";

@Module({ controllers: [VisitasController] })
export class VisitasModule {}

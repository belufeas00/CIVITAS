import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import { Public } from "../auth/public.decorator";
import { PrismaService } from "../prisma/prisma.service";
import { diaArgentino } from "../common/hora-argentina";
import { RegistrarVisitaDto } from "./registrar-visita.dto";

@Controller("visitas")
export class VisitasController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Post()
  @HttpCode(204)
  async registrar(@Body() { seccion, plataforma, rangoEdad }: RegistrarVisitaDto) {
    await this.prisma.$executeRaw`
      INSERT INTO "VisitaDiaria" ("dia", "plataforma", "seccion", "rangoEdad", "cantidad")
      VALUES (${diaArgentino()}::date, ${plataforma}, ${seccion}, ${rangoEdad ?? ""}, 1)
      ON CONFLICT ("dia", "plataforma", "seccion", "rangoEdad")
      DO UPDATE SET "cantidad" = "VisitaDiaria"."cantidad" + 1`;
  }
}

import { Controller, Get, Param } from "@nestjs/common";
import { Public } from "../auth/public.decorator";
import { PartidosService } from "./partidos.service";

@Controller("partidos")
export class PartidosController {
  constructor(private readonly partidosService: PartidosService) {}

  @Public()
  @Get()
  listar() {
    return this.partidosService.listar();
  }

  @Public()
  @Get(":id")
  obtener(@Param("id") id: string) {
    return this.partidosService.obtener(id);
  }

  @Public()
  @Get(":id/candidaturas-completas")
  obtenerListaElectoralCompleta(@Param("id") id: string) {
    return this.partidosService.obtenerListaElectoralCompleta(id);
  }
}

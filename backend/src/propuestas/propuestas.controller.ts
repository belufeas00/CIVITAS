import { Controller, Get, Query } from "@nestjs/common";
import { Public } from "../auth/public.decorator";
import { PropuestasService } from "./propuestas.service";

@Controller("propuestas")
export class PropuestasController {
  constructor(private readonly propuestasService: PropuestasService) {}

  @Public()
  @Get()
  listar(@Query("partidoId") partidoId?: string, @Query("temaId") temaId?: string) {
    return this.propuestasService.listar({ partidoId, temaId });
  }
}

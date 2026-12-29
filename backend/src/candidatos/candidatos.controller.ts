import { Controller, Get, Param } from "@nestjs/common";
import { Public } from "../auth/public.decorator";
import { CandidatosService } from "./candidatos.service";

@Controller("candidatos")
export class CandidatosController {
  constructor(private readonly candidatosService: CandidatosService) {}

  @Public()
  @Get(":id")
  obtener(@Param("id") id: string) {
    return this.candidatosService.obtener(id);
  }
}

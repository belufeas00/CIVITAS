import { Controller, Get } from "@nestjs/common";
import { Public } from "../auth/public.decorator";
import { FuentesService } from "./fuentes.service";

@Controller("fuentes")
export class FuentesController {
  constructor(private readonly fuentesService: FuentesService) {}

  @Public()
  @Get()
  listarEstado() {
    return this.fuentesService.listarEstado();
  }
}

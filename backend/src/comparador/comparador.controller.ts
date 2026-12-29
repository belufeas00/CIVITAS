import { Body, Controller, Post } from "@nestjs/common";
import { Public } from "../auth/public.decorator";
import { ComparadorService } from "./comparador.service";
import { ComparadorRequestDto } from "./dto/comparador-request.dto";

@Controller("comparador")
export class ComparadorController {
  constructor(private readonly comparadorService: ComparadorService) {}

  @Public()
  @Post()
  comparar(@Body() dto: ComparadorRequestDto) {
    return this.comparadorService.comparar(dto);
  }
}

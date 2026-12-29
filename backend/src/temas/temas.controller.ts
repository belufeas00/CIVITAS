import { Controller, Get } from "@nestjs/common";
import { Public } from "../auth/public.decorator";
import { TemasService } from "./temas.service";

@Controller("temas")
export class TemasController {
  constructor(private readonly temasService: TemasService) {}

  @Public()
  @Get()
  listar() {
    return this.temasService.listar();
  }
}

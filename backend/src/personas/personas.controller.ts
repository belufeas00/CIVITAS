import { Controller, Get, Param, Query } from "@nestjs/common";
import { Public } from "../auth/public.decorator";
import { PersonasService } from "./personas.service";

@Controller("personas")
export class PersonasController {
  constructor(private readonly personasService: PersonasService) {}

  @Public()
  @Get()
  buscar(@Query("query") query?: string) {
    return this.personasService.buscar(query ?? "");
  }

  @Public()
  @Get(":id")
  obtener(@Param("id") id: string) {
    return this.personasService.obtener(id);
  }
}

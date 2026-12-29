import { Controller, Get, Param, Query } from "@nestjs/common";
import { Public } from "../auth/public.decorator";
import { validarAnio, validarPagina } from "../common/consulta";
import { LeyesService } from "./leyes.service";

@Controller("leyes")
export class LeyesController {
  constructor(private readonly leyesService: LeyesService) {}

  @Public()
  @Get("actividad")
  listarActividad(
    @Query("tipo") tipo?: string,
    @Query("query") query?: string,
    @Query("anio") anio?: string,
    @Query("pagina") pagina?: string,
    @Query("porPagina") porPagina?: string,
  ) {
    return this.leyesService.listarActividad(
      {
        tipo: tipo === "LEY" || tipo === "PROYECTO" ? tipo : undefined,
        query: query || undefined,
        anio: validarAnio(anio),
      },
      ...validarPagina(pagina, porPagina),
    );
  }

  @Public()
  @Get("proyectos/:id")
  obtenerProyecto(@Param("id") id: string) {
    return this.leyesService.obtenerProyecto(id);
  }

  @Public()
  @Get(":id")
  obtener(@Param("id") id: string) {
    return this.leyesService.obtener(id);
  }
}

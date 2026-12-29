import { Controller, Get, Param, Query } from "@nestjs/common";
import { TipoEleccion } from "@prisma/client";
import { Public } from "../auth/public.decorator";
import { validarAnio, validarEnum } from "../common/consulta";
import { EleccionesService } from "./elecciones.service";

@Controller("elecciones")
export class EleccionesController {
  constructor(private readonly eleccionesService: EleccionesService) {}

  @Public()
  @Get()
  listar(@Query("pais") pais?: string, @Query("anio") anio?: string, @Query("tipo") tipo?: string) {
    return this.eleccionesService.listar({
      pais,
      anio: validarAnio(anio),
      tipo: validarEnum(tipo, TipoEleccion, "tipo"),
    });
  }

  @Public()
  @Get(":id")
  obtener(@Param("id") id: string) {
    return this.eleccionesService.obtener(id);
  }

  @Public()
  @Get(":id/candidatos")
  listarCandidatos(@Param("id") id: string) {
    return this.eleccionesService.listarCandidatos(id);
  }

  @Public()
  @Get(":id/candidaturas-por-partido")
  listarCandidaturasPorPartido(@Param("id") id: string) {
    return this.eleccionesService.listarCandidaturasPorPartido(id);
  }

  @Public()
  @Get(":id/candidaturas-por-distrito")
  listarCandidaturasPorDistrito(@Param("id") id: string) {
    return this.eleccionesService.listarCandidaturasPorDistrito(id);
  }
}

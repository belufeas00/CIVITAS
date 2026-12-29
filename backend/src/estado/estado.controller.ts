import { BadRequestException, Controller, Get, Param, Query } from "@nestjs/common";
import { PoderEstado, TipoActividadPolitica } from "@prisma/client";
import { Public } from "../auth/public.decorator";
import { validarEnum, validarPagina } from "../common/consulta";
import { EstadoService } from "./estado.service";

function validarFecha(valor: string | undefined, nombre: string): string | undefined {
  if (!valor) return undefined;
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(valor) ? new Date(valor) : null;
  if (!fecha || isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== valor) {
    throw new BadRequestException(`${nombre} debe ser una fecha con el formato AAAA-MM-DD.`);
  }
  return valor;
}

@Controller("estado")
export class EstadoController {
  constructor(private readonly estadoService: EstadoService) {}

  @Public()
  @Get("organigrama")
  organigrama(@Query("poder") poder?: string) {
    return this.estadoService.organigrama(validarEnum(poder, PoderEstado, "poder"));
  }

  @Public()
  @Get("organismos/:id")
  obtenerOrganismo(@Param("id") id: string) {
    return this.estadoService.obtenerOrganismo(id);
  }

  @Public()
  @Get("actividades")
  listarActividades(
    @Query("tipo") tipo?: string,
    @Query("legisladorId") legisladorId?: string,
    @Query("organismoId") organismoId?: string,
    @Query("eleccionId") eleccionId?: string,
    @Query("candidatoId") candidatoId?: string,
    @Query("query") query?: string,
    @Query("desde") desde?: string,
    @Query("hasta") hasta?: string,
    @Query("pagina") pagina?: string,
    @Query("porPagina") porPagina?: string,
  ) {
    return this.estadoService.listarActividades(
      {
        tipo: validarEnum(tipo, TipoActividadPolitica, "tipo"),
        legisladorId: legisladorId || undefined,
        organismoId: organismoId || undefined,
        eleccionId: eleccionId || undefined,
        candidatoId: candidatoId || undefined,
        query: query?.trim() || undefined,
        desde: validarFecha(desde, "desde"),
        hasta: validarFecha(hasta, "hasta"),
      },
      ...validarPagina(pagina, porPagina),
    );
  }

  @Public()
  @Get("actividades/por-dia/:mes")
  contarActividadesPorDia(@Param("mes") mes: string, @Query("tipo") tipo?: string, @Query("query") query?: string) {
    validarFecha(`${mes}-01`, "mes");
    return this.estadoService.contarActividadesPorDia(mes, {
      tipo: validarEnum(tipo, TipoActividadPolitica, "tipo"),
      query: query?.trim() || undefined,
    });
  }

  @Public()
  @Get("actividades/:id")
  obtenerActividad(@Param("id") id: string) {
    return this.estadoService.obtenerActividad(id);
  }
}

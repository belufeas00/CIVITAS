import { BadRequestException, Controller, Get, Param, Query } from "@nestjs/common";
import { Camara } from "@prisma/client";
import { Public } from "../auth/public.decorator";
import { validarAnio, validarPagina } from "../common/consulta";
import { LegislaturaService } from "./legislatura.service";

function parseCamara(valor: string | undefined): Camara {
  const normalizado = valor?.toUpperCase();
  if (normalizado !== "DIPUTADOS" && normalizado !== "SENADO") {
    throw new BadRequestException('camara debe ser "DIPUTADOS" o "SENADO".');
  }
  return normalizado;
}

@Controller("legislatura")
export class LegislaturaController {
  constructor(private readonly legislaturaService: LegislaturaService) {}

  @Public()
  @Get("legisladores")
  listarLegisladores(
    @Query("camara") camara?: string,
    @Query("bloque") bloque?: string,
    @Query("distrito") distrito?: string,
    @Query("vigente") vigente?: string,
  ) {
    return this.legislaturaService.listarLegisladores({
      camara: camara ? parseCamara(camara) : undefined,
      bloque,
      distrito,
      vigente: vigente === "true",
    });
  }

  @Public()
  @Get("legisladores/:id")
  obtenerLegislador(
    @Param("id") id: string,
    @Query("pagina") pagina?: string,
    @Query("porPagina") porPagina?: string,
    @Query("soloLeyes") soloLeyes?: string,
  ) {
    return this.legislaturaService.obtenerLegislador(id, ...validarPagina(pagina, porPagina), soloLeyes === "true");
  }

  @Public()
  @Get("votaciones")
  listarVotaciones(@Query("camara") camara: string, @Query("anio") anio?: string, @Query("conLey") conLey?: string) {
    return this.legislaturaService.listarVotaciones(
      parseCamara(camara),
      validarAnio(anio),
      conLey === undefined ? undefined : conLey === "true",
    );
  }

  @Public()
  @Get("composicion/:camara/:anio")
  async obtenerComposicion(@Param("camara") camara: string, @Param("anio") anio: string) {
    return { composicion: await this.legislaturaService.obtenerComposicion(parseCamara(camara), validarAnio(anio)!) };
  }

  @Public()
  @Get("votaciones/:camara/:actaId")
  obtenerVotacion(@Param("camara") camara: string, @Param("actaId") actaId: string) {
    return this.legislaturaService.obtenerVotacion(parseCamara(camara), actaId);
  }
}

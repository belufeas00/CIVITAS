import { BadRequestException, Body, Controller, Get, HttpCode, Param, Post, Query, UseGuards } from "@nestjs/common";
import { EstadoCambio } from "@prisma/client";
import type { AccionLoteCambios } from "@civitas/shared";
import { CurrentUsuario, RequestUsuario } from "../auth/current-usuario.decorator";
import { AdminGuard } from "./admin.guard";
import { AdminService } from "./admin.service";
import { EstadisticasService } from "./estadisticas.service";

const ESTADOS: EstadoCambio[] = ["PENDIENTE", "APROBADO", "RECHAZADO", "ERROR"];

@Controller("admin")
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly estadisticasService: EstadisticasService,
  ) {}

  @Get("resumen")
  resumen() {
    return this.adminService.resumen();
  }

  @Get("estadisticas")
  estadisticas(@Query("dias") dias?: string, @Query("eleccionId") eleccionId?: string) {
    return this.estadisticasService.obtener(
      Math.min(365, Math.max(1, Math.trunc(Number(dias)) || 30)),
      eleccionId || undefined,
    );
  }

  @Get("cambios")
  listarCambios(
    @Query("estado") estado?: string,
    @Query("fuente") fuente?: string,
    @Query("tipo") tipo?: string,
    @Query("pagina") pagina?: string,
    @Query("porPagina") porPagina?: string,
  ) {
    if (estado && !ESTADOS.includes(estado as EstadoCambio)) {
      throw new BadRequestException(`estado debe ser uno de: ${ESTADOS.join(", ")}.`);
    }
    return this.adminService.listarCambios(
      { estado: estado as EstadoCambio | undefined, fuente: fuente || undefined, tipo: tipo || undefined },
      Math.max(1, Number(pagina) || 1),
      Math.min(100, Math.max(1, Number(porPagina) || 25)),
    );
  }

  @Get("cambios/:id")
  obtenerCambio(@Param("id") id: string) {
    return this.adminService.obtenerCambio(id);
  }

  @Post("cambios/lote")
  resolverEnLote(@Body() accion: AccionLoteCambios, @CurrentUsuario() ctx: RequestUsuario) {
    return this.adminService.resolverEnLote(accion, ctx.usuario!.id);
  }

  @Post("cambios/:id/aprobar")
  aprobar(@Param("id") id: string, @CurrentUsuario() ctx: RequestUsuario) {
    return this.adminService.aprobar(id, ctx.usuario!.id);
  }

  @Post("cambios/:id/rechazar")
  rechazar(@Param("id") id: string, @CurrentUsuario() ctx: RequestUsuario) {
    return this.adminService.rechazar(id, ctx.usuario!.id);
  }

  @Get("alertas")
  listarAlertas(@Query("soloSinVer") soloSinVer?: string) {
    return this.adminService.listarAlertas(soloSinVer === "true");
  }

  @Post("alertas/vistas")
  @HttpCode(204)
  marcarTodasLasAlertasVistas() {
    return this.adminService.marcarTodasLasAlertasVistas();
  }

  @Post("alertas/:id/vista")
  @HttpCode(204)
  marcarAlertaVista(@Param("id") id: string) {
    return this.adminService.marcarAlertaVista(id);
  }

  @Post("importadores/:id/ejecutar")
  ejecutarImportador(@Param("id") id: string) {
    return this.adminService.ejecutarImportador(id);
  }
}

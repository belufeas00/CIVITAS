import { Body, Controller, ForbiddenException, Get, HttpCode, Param, Post, Query } from "@nestjs/common";
import { validarPagina } from "../common/consulta";
import { CurrentUsuario, RequestUsuario } from "../auth/current-usuario.decorator";
import { NotificacionesService } from "./notificaciones.service";

@Controller("notificaciones")
export class NotificacionesController {
  constructor(private readonly notificacionesService: NotificacionesService) {}

  @Get()
  listar(
    @CurrentUsuario() ctx: RequestUsuario,
    @Query("pagina") pagina?: string,
    @Query("porPagina") porPagina?: string,
  ) {
    return this.notificacionesService.listar(this.usuarioId(ctx), ...validarPagina(pagina, porPagina));
  }

  @Get("no-leidas")
  contarNoLeidas(@CurrentUsuario() ctx: RequestUsuario) {
    return this.notificacionesService.contarNoLeidas(this.usuarioId(ctx));
  }

  @Post("leidas")
  @HttpCode(204)
  marcarTodasLeidas(@CurrentUsuario() ctx: RequestUsuario) {
    return this.notificacionesService.marcarTodasLeidas(this.usuarioId(ctx));
  }

  @Post("dispositivos")
  @HttpCode(204)
  registrarDispositivo(@CurrentUsuario() ctx: RequestUsuario, @Body() body: { token?: string; plataforma?: string }) {
    return this.notificacionesService.registrarDispositivo(this.usuarioId(ctx), body.token, body.plataforma);
  }

  @Post("dispositivos/baja")
  @HttpCode(204)
  darDeBajaDispositivo(@CurrentUsuario() ctx: RequestUsuario, @Body() body: { token?: string }) {
    return this.notificacionesService.darDeBajaDispositivo(this.usuarioId(ctx), body.token);
  }

  @Post(":id/leida")
  @HttpCode(204)
  marcarLeida(@CurrentUsuario() ctx: RequestUsuario, @Param("id") id: string) {
    return this.notificacionesService.marcarLeida(this.usuarioId(ctx), id);
  }

  private usuarioId(ctx: RequestUsuario): string {
    if (!ctx.usuario) throw new ForbiddenException("Debe completar su perfil antes de continuar.");
    return ctx.usuario.id;
  }
}

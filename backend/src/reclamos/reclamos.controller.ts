import { Body, Controller, ForbiddenException, Get, HttpCode, Param, Post, Query, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { AdminGuard } from "../admin/admin.guard";
import { CurrentUsuario, RequestUsuario } from "../auth/current-usuario.decorator";
import { CrearReclamoDto, ResponderReclamoDto } from "./reclamos.dto";
import { ReclamosService } from "./reclamos.service";

@Controller()
export class ReclamosController {
  constructor(private readonly reclamos: ReclamosService) {}

  @Get("reclamos")
  listarMios(@CurrentUsuario() ctx: RequestUsuario) {
    return this.reclamos.listarMios(this.usuarioId(ctx));
  }

  @Post("reclamos")
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  crear(@CurrentUsuario() ctx: RequestUsuario, @Body() datos: CrearReclamoDto) {
    return this.reclamos.crear(this.usuarioId(ctx), datos);
  }

  @Get("admin/reclamos")
  @UseGuards(AdminGuard)
  listarTodos(@Query("respondidos") respondidos?: string) {
    return this.reclamos.listarTodos(respondidos === "true");
  }

  @Post("admin/reclamos/:id/responder")
  @UseGuards(AdminGuard)
  @HttpCode(204)
  responder(@Param("id") id: string, @Body() { respuesta }: ResponderReclamoDto) {
    return this.reclamos.responder(id, respuesta);
  }

  private usuarioId(ctx: RequestUsuario) {
    if (!ctx.usuario) throw new ForbiddenException("Completá tu perfil para escribirnos.");
    return ctx.usuario.id;
  }
}

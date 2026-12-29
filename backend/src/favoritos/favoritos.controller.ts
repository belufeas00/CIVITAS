import { Controller, Delete, ForbiddenException, Get, Param, Post } from "@nestjs/common";
import { CurrentUsuario, RequestUsuario } from "../auth/current-usuario.decorator";
import { FavoritosService } from "./favoritos.service";

@Controller("favoritos")
export class FavoritosController {
  constructor(private readonly favoritosService: FavoritosService) {}

  @Get("ids")
  obtenerIds(@CurrentUsuario() ctx: RequestUsuario) {
    this.exigirUsuario(ctx);
    return this.favoritosService.obtenerIds(ctx.usuario!.id);
  }

  @Get()
  obtenerCompletos(@CurrentUsuario() ctx: RequestUsuario) {
    this.exigirUsuario(ctx);
    return this.favoritosService.obtenerCompletos(ctx.usuario!.id);
  }

  @Post("candidatos/:candidatoId")
  marcarCandidato(@CurrentUsuario() ctx: RequestUsuario, @Param("candidatoId") candidatoId: string) {
    this.exigirUsuario(ctx);
    return this.favoritosService.marcarCandidato(ctx.usuario!.id, candidatoId);
  }

  @Delete("candidatos/:candidatoId")
  quitarCandidato(@CurrentUsuario() ctx: RequestUsuario, @Param("candidatoId") candidatoId: string) {
    this.exigirUsuario(ctx);
    return this.favoritosService.quitarCandidato(ctx.usuario!.id, candidatoId);
  }

  @Post("propuestas/:propuestaId")
  marcarPropuesta(@CurrentUsuario() ctx: RequestUsuario, @Param("propuestaId") propuestaId: string) {
    this.exigirUsuario(ctx);
    return this.favoritosService.marcarPropuesta(ctx.usuario!.id, propuestaId);
  }

  @Delete("propuestas/:propuestaId")
  quitarPropuesta(@CurrentUsuario() ctx: RequestUsuario, @Param("propuestaId") propuestaId: string) {
    this.exigirUsuario(ctx);
    return this.favoritosService.quitarPropuesta(ctx.usuario!.id, propuestaId);
  }

  @Post("legisladores/:legisladorId")
  marcarLegislador(@CurrentUsuario() ctx: RequestUsuario, @Param("legisladorId") legisladorId: string) {
    this.exigirUsuario(ctx);
    return this.favoritosService.marcarLegislador(ctx.usuario!.id, legisladorId);
  }

  @Delete("legisladores/:legisladorId")
  quitarLegislador(@CurrentUsuario() ctx: RequestUsuario, @Param("legisladorId") legisladorId: string) {
    this.exigirUsuario(ctx);
    return this.favoritosService.quitarLegislador(ctx.usuario!.id, legisladorId);
  }

  private exigirUsuario(ctx: RequestUsuario) {
    if (!ctx.usuario) throw new ForbiddenException("Debe completar su perfil antes de continuar.");
  }
}

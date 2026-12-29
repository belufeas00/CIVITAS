import { Body, Controller, ForbiddenException, Param, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { CurrentUsuario, RequestUsuario } from "../auth/current-usuario.decorator";
import { AfinidadService } from "./afinidad.service";
import { IniciarTestDto } from "./dto/iniciar-test.dto";
import { ResponderPreguntaDto } from "./dto/responder-pregunta.dto";

@Controller("afinidad")
export class AfinidadController {
  constructor(private readonly afinidadService: AfinidadService) {}

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("tests")
  iniciar(@CurrentUsuario() ctx: RequestUsuario, @Body() dto: IniciarTestDto) {
    this.exigirUsuario(ctx);
    return this.afinidadService.iniciarTest(ctx.usuario!.id, dto.eleccionId);
  }

  @Post("tests/:testId/respuestas")
  responder(@CurrentUsuario() ctx: RequestUsuario, @Param("testId") testId: string, @Body() dto: ResponderPreguntaDto) {
    this.exigirUsuario(ctx);
    return this.afinidadService.responder(ctx.usuario!.id, testId, dto.preguntaId, dto.opcionId);
  }

  @Post("tests/:testId/finalizar")
  finalizar(@CurrentUsuario() ctx: RequestUsuario, @Param("testId") testId: string) {
    this.exigirUsuario(ctx);
    return this.afinidadService.finalizar(ctx.usuario!.id, testId);
  }

  private exigirUsuario(ctx: RequestUsuario) {
    if (!ctx.usuario) throw new ForbiddenException("Debe completar su perfil antes de continuar.");
  }
}

import { Body, Controller, Get, NotFoundException, Put } from "@nestjs/common";
import { AllowIncompleteProfile } from "../auth/allow-incomplete-profile.decorator";
import { CurrentUsuario, RequestUsuario } from "../auth/current-usuario.decorator";
import { ActualizarPerfilDto } from "./dto/actualizar-perfil.dto";
import { UsuariosService } from "./usuarios.service";

@Controller("usuarios")
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get("me")
  @AllowIncompleteProfile()
  meObtener(@CurrentUsuario() ctx: RequestUsuario) {
    if (!ctx.usuario) throw new NotFoundException("Perfil no encontrado.");
    return this.usuariosService.obtenerPerfil(ctx.usuario.id);
  }

  @Put("me")
  meActualizar(@CurrentUsuario() ctx: RequestUsuario, @Body() dto: ActualizarPerfilDto) {
    if (!ctx.usuario) throw new NotFoundException("Perfil no encontrado.");
    return this.usuariosService.actualizarPerfil(ctx.usuario.id, dto);
  }
}

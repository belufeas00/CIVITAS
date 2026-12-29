import { Body, Controller, Post } from "@nestjs/common";
import { AllowIncompleteProfile } from "./allow-incomplete-profile.decorator";
import { AuthService } from "./auth.service";
import { CurrentUsuario, RequestUsuario } from "./current-usuario.decorator";
import { CompletarPerfilDto } from "./dto/completar-perfil.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("perfil")
  @AllowIncompleteProfile()
  completarPerfil(@CurrentUsuario() ctx: RequestUsuario, @Body() dto: CompletarPerfilDto) {
    return this.authService.completarPerfil(ctx.firebaseUid, ctx.email, dto);
  }
}

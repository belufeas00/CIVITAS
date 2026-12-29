import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import type { RequestUsuario } from "../auth/current-usuario.decorator";
import { FirebaseAdminService } from "../auth/firebase-admin.service";

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly firebaseAdmin: FirebaseAdminService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const ctx = request.usuarioCtx as RequestUsuario | undefined;
    if (ctx?.usuario?.rol !== "ADMIN") {
      throw new ForbiddenException("Esta sección es solo para administradores.");
    }
    const token = (request.headers.authorization as string).slice("Bearer ".length);
    try {
      await this.firebaseAdmin.auth().verifyIdToken(token, true);
    } catch {
      throw new UnauthorizedException("Tu sesión ya no es válida. Volvé a ingresar.");
    }
    return true;
  }
}

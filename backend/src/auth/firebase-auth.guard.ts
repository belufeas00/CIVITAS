import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { DecodedIdToken } from "firebase-admin/auth";
import { PrismaService } from "../prisma/prisma.service";
import { ALLOW_INCOMPLETE_PROFILE_KEY } from "./allow-incomplete-profile.decorator";
import { FirebaseAdminService } from "./firebase-admin.service";
import { IS_PUBLIC_KEY } from "./public.decorator";

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(
    private readonly firebaseAdmin: FirebaseAdminService,
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthorizedException("Falta el token de autenticación (Authorization: Bearer <idToken>).");
    }

    const idToken = authHeader.slice("Bearer ".length);
    let decoded: DecodedIdToken;
    try {
      decoded = await this.firebaseAdmin.auth().verifyIdToken(idToken);
    } catch {
      throw new UnauthorizedException("Token inválido o expirado.");
    }

    if (!decoded.email_verified) {
      throw new ForbiddenException("Confirmá tu email con el enlace que te mandamos para poder continuar.");
    }

    const usuario = await this.prisma.usuario.findUnique({ where: { firebaseUid: decoded.uid } });

    const allowIncomplete = this.reflector.getAllAndOverride<boolean>(ALLOW_INCOMPLETE_PROFILE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!usuario && !allowIncomplete) {
      throw new ForbiddenException("Debe completar su perfil antes de continuar (POST /api/v1/auth/perfil).");
    }

    request.usuarioCtx = {
      firebaseUid: decoded.uid,
      email: decoded.email ?? usuario?.email ?? "",
      usuario,
    };
    return true;
  }
}

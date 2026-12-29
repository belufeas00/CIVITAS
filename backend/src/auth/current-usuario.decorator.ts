import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Usuario } from "@prisma/client";

export interface RequestUsuario {
  firebaseUid: string;
  email: string;
  usuario: Usuario | null;
}

export const CurrentUsuario = createParamDecorator((_data: unknown, ctx: ExecutionContext): RequestUsuario => {
  const request = ctx.switchToHttp().getRequest();
  return request.usuarioCtx as RequestUsuario;
});

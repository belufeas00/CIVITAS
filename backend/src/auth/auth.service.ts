import { CompletarPerfilInput, problemaPerfil, UsuarioPerfil } from "@civitas/shared";
import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { mapUsuarioAPerfil } from "../usuarios/usuarios.mapper";

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async completarPerfil(firebaseUid: string, email: string, input: CompletarPerfilInput): Promise<UsuarioPerfil> {
    const problema = problemaPerfil(input);
    if (problema) throw new BadRequestException(problema);
    const usuario = await this.prisma.usuario.upsert({
      where: { firebaseUid },
      update: {},
      create: {
        firebaseUid,
        email,
        nombre: input.nombre,
        apellido: input.apellido,
        pais: input.pais,
        anioNacimiento: input.anioNacimiento,
        zonaGeografica: input.zonaGeografica,
      },
      include: { temasPrioritarios: true },
    });
    return mapUsuarioAPerfil(usuario);
  }
}

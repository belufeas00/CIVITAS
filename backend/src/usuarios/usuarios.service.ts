import { ActualizarPerfilInput, problemaPerfil, UsuarioPerfil } from "@civitas/shared";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { mapUsuarioAPerfil } from "./usuarios.mapper";

const INCLUDE_TEMAS = { temasPrioritarios: true } as const;

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  async obtenerPerfil(usuarioId: string): Promise<UsuarioPerfil> {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: usuarioId },
      include: INCLUDE_TEMAS,
    });
    if (!usuario) throw new NotFoundException("Usuario no encontrado.");
    return mapUsuarioAPerfil(usuario);
  }

  async actualizarPerfil(usuarioId: string, input: ActualizarPerfilInput): Promise<UsuarioPerfil> {
    const problema = problemaPerfil(input);
    if (problema) throw new BadRequestException(problema);
    const { temasPrioritarios, ...datos } = input;
    if (datos.apellido !== undefined) datos.apellido = datos.apellido.trim() || null;
    const temaIds = temasPrioritarios && [...new Set(temasPrioritarios)];
    if (temaIds && (await this.prisma.tema.count({ where: { id: { in: temaIds } } })) !== temaIds.length) {
      throw new BadRequestException("Alguno de los temas elegidos ya no existe.");
    }

    await this.prisma.usuario.update({
      where: { id: usuarioId },
      data: {
        ...datos,
        temasPrioritarios: temaIds && { deleteMany: {}, create: temaIds.map((temaId) => ({ temaId })) },
      },
    });

    return this.obtenerPerfil(usuarioId);
  }
}

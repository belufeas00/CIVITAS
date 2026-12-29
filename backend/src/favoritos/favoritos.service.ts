import { FavoritosCompletos, FavoritosIds } from "@civitas/shared";
import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { mapCandidato } from "../elecciones/elecciones.mapper";
import { mapPropuesta } from "../propuestas/propuestas.mapper";
import { mapLegislador } from "../legislatura/legislatura.mapper";

const siNoExiste = (mensaje: string) => (error: unknown) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003")
    throw new NotFoundException(mensaje);
  throw error;
};

@Injectable()
export class FavoritosService {
  constructor(private readonly prisma: PrismaService) {}

  async obtenerIds(usuarioId: string): Promise<FavoritosIds> {
    const [candidatos, propuestas, legisladores] = await Promise.all([
      this.prisma.favoritoCandidato.findMany({ where: { usuarioId }, select: { candidatoId: true } }),
      this.prisma.favoritoPropuesta.findMany({ where: { usuarioId }, select: { propuestaId: true } }),
      this.prisma.favoritoLegislador.findMany({ where: { usuarioId }, select: { legisladorId: true } }),
    ]);
    return {
      candidatoIds: candidatos.map((f) => f.candidatoId),
      propuestaIds: propuestas.map((f) => f.propuestaId),
      legisladorIds: legisladores.map((f) => f.legisladorId),
    };
  }

  async obtenerCompletos(usuarioId: string): Promise<FavoritosCompletos> {
    const [candidatos, propuestas, legisladores] = await Promise.all([
      this.prisma.favoritoCandidato.findMany({
        where: { usuarioId },
        orderBy: { createdAt: "desc" },
        include: { candidato: { include: { partido: true, legislador: true } } },
      }),
      this.prisma.favoritoPropuesta.findMany({
        where: { usuarioId },
        orderBy: { createdAt: "desc" },
        include: { propuesta: { include: { versiones: true, temas: { include: { tema: true } } } } },
      }),
      this.prisma.favoritoLegislador.findMany({
        where: { usuarioId },
        orderBy: { createdAt: "desc" },
        include: { legislador: true },
      }),
    ]);
    return {
      candidatos: candidatos.map((f) => mapCandidato(f.candidato)),
      propuestas: propuestas.map((f) => mapPropuesta(f.propuesta)),
      legisladores: legisladores.map((f) => mapLegislador(f.legislador)),
    };
  }

  async marcarCandidato(usuarioId: string, candidatoId: string): Promise<{ ok: true }> {
    await this.prisma.favoritoCandidato
      .upsert({
        where: { usuarioId_candidatoId: { usuarioId, candidatoId } },
        update: {},
        create: { usuarioId, candidatoId },
      })
      .catch(siNoExiste("Candidato no encontrado."));
    return { ok: true };
  }

  async quitarCandidato(usuarioId: string, candidatoId: string): Promise<{ ok: true }> {
    await this.prisma.favoritoCandidato.deleteMany({ where: { usuarioId, candidatoId } });
    return { ok: true };
  }

  async marcarPropuesta(usuarioId: string, propuestaId: string): Promise<{ ok: true }> {
    await this.prisma.favoritoPropuesta
      .upsert({
        where: { usuarioId_propuestaId: { usuarioId, propuestaId } },
        update: {},
        create: { usuarioId, propuestaId },
      })
      .catch(siNoExiste("Propuesta no encontrada."));
    return { ok: true };
  }

  async quitarPropuesta(usuarioId: string, propuestaId: string): Promise<{ ok: true }> {
    await this.prisma.favoritoPropuesta.deleteMany({ where: { usuarioId, propuestaId } });
    return { ok: true };
  }

  async marcarLegislador(usuarioId: string, legisladorId: string): Promise<{ ok: true }> {
    await this.prisma.favoritoLegislador
      .upsert({
        where: { usuarioId_legisladorId: { usuarioId, legisladorId } },
        update: {},
        create: { usuarioId, legisladorId },
      })
      .catch(siNoExiste("Legislador no encontrado."));
    return { ok: true };
  }

  async quitarLegislador(usuarioId: string, legisladorId: string): Promise<{ ok: true }> {
    await this.prisma.favoritoLegislador.deleteMany({ where: { usuarioId, legisladorId } });
    return { ok: true };
  }
}

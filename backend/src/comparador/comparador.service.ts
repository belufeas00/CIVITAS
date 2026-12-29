import { ComparadorRequest, ComparadorResultado } from "@civitas/shared";
import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { mapCandidato } from "../elecciones/elecciones.mapper";
import { mapPropuesta } from "../propuestas/propuestas.mapper";

const INCLUDE_PROPUESTA = {
  versiones: true,
  temas: { include: { tema: true } },
} as const;

@Injectable()
export class ComparadorService {
  constructor(private readonly prisma: PrismaService) {}

  async comparar(input: ComparadorRequest): Promise<ComparadorResultado> {
    const eleccion = await this.prisma.eleccion.findUnique({ where: { id: input.eleccionId } });
    if (!eleccion) throw new NotFoundException("Elección no encontrada.");
    if (eleccion.tipo !== "PRESIDENCIAL") {
      throw new ForbiddenException("El comparador solo está disponible para elecciones presidenciales.");
    }

    const candidatos = await this.prisma.candidato.findMany({
      where: { id: { in: input.candidatoIds } },
      include: { partido: true },
    });
    if (candidatos.length !== input.candidatoIds.length) {
      throw new NotFoundException("Uno o más candidatos no existen.");
    }

    const partidoIdPorCandidato = new Map(candidatos.map((c) => [c.id, c.partidoId]));
    const partidoIds = [...new Set(candidatos.map((c) => c.partidoId))];

    const propuestas = await this.prisma.propuesta.findMany({
      where: {
        archivada: false,
        partidoId: { in: partidoIds },
        temas: input.temaIds ? { some: { temaId: { in: input.temaIds } } } : undefined,
      },
      include: INCLUDE_PROPUESTA,
    });

    const temas = input.temaIds
      ? await this.prisma.tema.findMany({ where: { id: { in: input.temaIds } } })
      : await this.prisma.tema.findMany({
          where: { propuestaTemas: { some: { propuesta: { archivada: false, partidoId: { in: partidoIds } } } } },
        });

    const filas = temas.map((tema) => ({
      tema: { id: tema.id, nombre: tema.nombre, descripcion: tema.descripcion },
      celdas: input.candidatoIds.map((candidatoId) => {
        const partidoId = partidoIdPorCandidato.get(candidatoId);
        return {
          candidatoId,
          propuestas: propuestas
            .filter((p) => p.partidoId === partidoId && p.temas.some((t) => t.temaId === tema.id))
            .map(mapPropuesta),
        };
      }),
    }));

    const ordenados = input.candidatoIds.map((id) => candidatos.find((c) => c.id === id)!);
    return {
      candidatos: ordenados.map(mapCandidato),
      filas,
    };
  }
}

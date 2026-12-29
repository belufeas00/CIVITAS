import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { mapPropuesta } from "./propuestas.mapper";

export interface FiltroPropuestas {
  partidoId?: string;
  temaId?: string;
}

const INCLUDE = {
  versiones: true,
  temas: { include: { tema: true } },
} as const;

@Injectable()
export class PropuestasService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(filtro: FiltroPropuestas) {
    const propuestas = await this.prisma.propuesta.findMany({
      where: {
        archivada: false,
        partidoId: filtro.partidoId,
        temas: filtro.temaId ? { some: { temaId: filtro.temaId } } : undefined,
      },
      include: INCLUDE,
      orderBy: { titulo: "asc" },
    });
    return propuestas.map(mapPropuesta);
  }
}

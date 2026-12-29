import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { mapCandidato } from "../elecciones/elecciones.mapper";

@Injectable()
export class CandidatosService {
  constructor(private readonly prisma: PrismaService) {}

  async obtener(id: string) {
    const candidato = await this.prisma.candidato.findUnique({
      where: { id },
      include: { partido: true, legislador: true },
    });
    if (!candidato) throw new NotFoundException("Candidato no encontrado.");
    return mapCandidato(candidato);
  }
}

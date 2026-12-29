import { Tema as TemaDto } from "@civitas/shared";
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class TemasService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(): Promise<TemaDto[]> {
    const temas = await this.prisma.tema.findMany({ orderBy: { nombre: "asc" } });
    return temas.map((t) => ({ id: t.id, nombre: t.nombre, descripcion: t.descripcion }));
  }
}

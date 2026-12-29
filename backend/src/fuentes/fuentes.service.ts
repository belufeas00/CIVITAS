import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class FuentesService {
  constructor(private readonly prisma: PrismaService) {}

  async listarEstado() {
    const fuentes = await this.prisma.fuenteEstado.findMany({ orderBy: { fuente: "asc" } });
    return fuentes.map((f) => ({
      fuente: f.fuente,
      ultimaEjecucionEn: f.ultimaEjecucionEn.toISOString(),
      fechaDatoMasReciente: f.fechaDatoMasReciente ? f.fechaDatoMasReciente.toISOString() : null,
      fechaPublicadaFuente: f.fechaPublicadaFuente ? f.fechaPublicadaFuente.toISOString() : null,
      confiable: f.confiable,
      detalle: f.detalle,
    }));
  }
}

import { IniciarTestResult, ResultadoTestAfinidad } from "@civitas/shared";
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { calcularAfinidadPorTema } from "./afinidad.calculo";

@Injectable()
export class AfinidadService {
  constructor(private readonly prisma: PrismaService) {}

  async iniciarTest(usuarioId: string, eleccionId: string): Promise<IniciarTestResult> {
    const eleccion = await this.prisma.eleccion.findUnique({ where: { id: eleccionId } });
    if (!eleccion) throw new NotFoundException("Elección no encontrada.");
    if (!eleccion.activa) throw new ForbiddenException("Esta elección ya no está disponible.");
    if (eleccion.tipo !== "PRESIDENCIAL") {
      throw new ForbiddenException("El test de afinidad solo está disponible para elecciones presidenciales.");
    }

    const testExistente = await this.prisma.testAfinidad.findFirst({
      where: { usuarioId, eleccionId, finalizadoEn: null },
      orderBy: { createdAt: "desc" },
      include: { respuestas: { select: { preguntaId: true } } },
    });
    const test = testExistente ?? (await this.prisma.testAfinidad.create({ data: { usuarioId, eleccionId } }));

    const preguntas = await this.prisma.preguntaAfinidad.findMany({
      where: { eleccionId },
      include: { opciones: { orderBy: { valor: "asc" } } },
      orderBy: { texto: "asc" },
    });

    return {
      testId: test.id,
      preguntas: preguntas.map((p) => ({
        id: p.id,
        texto: p.texto,
        temaId: p.temaId,
        opciones: p.opciones.map((o) => ({ id: o.id, texto: o.texto, valor: o.valor })),
      })),
      respondidas: testExistente?.respuestas.map((r) => r.preguntaId) ?? [],
    };
  }

  async responder(usuarioId: string, testId: string, preguntaId: string, opcionId: string): Promise<{ ok: true }> {
    const test = await this.obtenerTestDeUsuario(usuarioId, testId);
    if (test.finalizadoEn) throw new ForbiddenException("El test ya fue finalizado.");

    const opcion = await this.prisma.opcionRespuesta.findFirst({
      where: { id: opcionId, preguntaId, pregunta: { eleccionId: test.eleccionId } },
    });
    if (!opcion) throw new BadRequestException("Esa respuesta no corresponde a una pregunta de este test.");

    await this.prisma.respuestaTest.upsert({
      where: { testId_preguntaId: { testId, preguntaId } },
      update: { opcionId },
      create: { testId, preguntaId, opcionId },
    });
    return { ok: true };
  }

  async finalizar(usuarioId: string, testId: string): Promise<ResultadoTestAfinidad> {
    const test = await this.obtenerTestDeUsuario(usuarioId, testId);
    if (!test.finalizadoEn) {
      if ((await this.prisma.respuestaTest.count({ where: { testId } })) === 0) {
        throw new BadRequestException("Respondé al menos una pregunta antes de finalizar.");
      }
      await this.prisma.testAfinidad.update({ where: { id: testId }, data: { finalizadoEn: new Date() } });
    }

    const resultado = await this.calcularRanking(testId, test.eleccionId, test.usuarioId);

    const escrituras = resultado.porTema.flatMap((tema) =>
      tema.ranking.map((entrada) =>
        this.prisma.afinidadUsuarioPartido.upsert({
          where: {
            testId_partidoId_temaId: { testId, partidoId: entrada.candidato.partido.id, temaId: tema.temaId },
          },
          update: { porcentaje: entrada.porcentaje },
          create: {
            testId,
            partidoId: entrada.candidato.partido.id,
            temaId: tema.temaId,
            porcentaje: entrada.porcentaje,
          },
        }),
      ),
    );
    if (escrituras.length > 0) await this.prisma.$transaction(escrituras);

    return resultado;
  }

  private async obtenerTestDeUsuario(usuarioId: string, testId: string) {
    const test = await this.prisma.testAfinidad.findUnique({ where: { id: testId } });
    if (!test || test.usuarioId !== usuarioId) throw new NotFoundException("Test de afinidad no encontrado.");
    return test;
  }

  private async calcularRanking(testId: string, eleccionId: string, usuarioId: string): Promise<ResultadoTestAfinidad> {
    const [respuestas, candidatosEleccion, temasPrioritarios] = await Promise.all([
      this.prisma.respuestaTest.findMany({
        where: { testId },
        include: { opcion: true, pregunta: { include: { tema: true } } },
      }),
      this.prisma.candidatoEleccion.findMany({
        where: { eleccionId },
        include: {
          candidato: { include: { partido: { include: { posicionesAfinidad: true } }, legislador: true } },
        },
      }),
      this.prisma.usuarioTemaPrioritario.findMany({ where: { usuarioId } }),
    ]);

    const temaIdsPrioritarios = new Set(temasPrioritarios.map((t) => t.temaId));

    const candidatosPorPartido = new Map<string, (typeof candidatosEleccion)[number]["candidato"]>();
    for (const { candidato } of candidatosEleccion) {
      if (!candidatosPorPartido.has(candidato.partidoId)) candidatosPorPartido.set(candidato.partidoId, candidato);
    }

    const temasPorId = new Map<
      string,
      {
        temaNombre: string;
        entradas: { candidato: (typeof candidatosEleccion)[number]["candidato"]; porcentaje: number }[];
      }
    >();

    for (const candidato of candidatosPorPartido.values()) {
      const posicionesPorPregunta = new Map(candidato.partido.posicionesAfinidad.map((p) => [p.preguntaId, p.valor]));

      const afinidadPorTema = calcularAfinidadPorTema(
        respuestas.map((r) => ({
          preguntaId: r.preguntaId,
          valor: r.opcion.valor,
          temaId: r.pregunta.temaId,
          temaNombre: r.pregunta.tema.nombre,
        })),
        posicionesPorPregunta,
      );

      for (const [temaId, { temaNombre, porcentaje }] of afinidadPorTema) {
        const tema = temasPorId.get(temaId) ?? { temaNombre, entradas: [] };
        tema.entradas.push({ candidato, porcentaje });
        temasPorId.set(temaId, tema);
      }
    }

    const mapCandidatoParaSalida = (candidato: (typeof candidatosEleccion)[number]["candidato"]) => ({
      id: candidato.id,
      nombre: candidato.nombre,
      apellido: candidato.apellido,
      biografia: candidato.biografia,
      fotoUrl: candidato.fotoUrl,
      companeroFormula: candidato.companeroFormula,
      companeroFormulaBiografia: candidato.companeroFormulaBiografia,
      partido: {
        id: candidato.partido.id,
        nombre: candidato.partido.nombre,
        siglas: candidato.partido.siglas,
        colorHex: candidato.partido.colorHex,
        logoUrl: candidato.partido.logoUrl,
        descripcion: candidato.partido.descripcion,
      },
      legisladorId: candidato.legislador?.id ?? null,
    });

    const porTema = Array.from(temasPorId.entries())
      .map(([temaId, v]) => ({
        temaId,
        temaNombre: v.temaNombre,
        esPrioritario: temaIdsPrioritarios.has(temaId),
        ranking: v.entradas
          .map((e) => ({ candidato: mapCandidatoParaSalida(e.candidato), porcentaje: e.porcentaje }))
          .sort((a, b) => b.porcentaje - a.porcentaje),
      }))
      .sort((a, b) => Number(b.esPrioritario) - Number(a.esPrioritario) || a.temaNombre.localeCompare(b.temaNombre));

    return { testId, eleccionId, porTema };
  }
}

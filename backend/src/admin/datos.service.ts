import { randomUUID } from "crypto";
import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { DatosAdmin, FilaAdmin, RecursoAdmin } from "@civitas/shared";
import { esPartidoReconocido } from "../partidos/agrupaciones-electorales.util";
import { PrismaService } from "../prisma/prisma.service";
import { AdminService } from "./admin.service";

interface Recurso<R extends RecursoAdmin> {
  listar(): Promise<FilaAdmin<R>[]>;
  guardar(id: string | null, datos: DatosAdmin[R]): Promise<string>;
  eliminar(id: string): Promise<unknown>;
}

const DIA_ARGENTINA = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
const HORA_ARGENTINA = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Argentina/Buenos_Aires",
  hour: "2-digit",
  minute: "2-digit",
});

const aDia = (dia: string) => new Date(`${dia}T00:00:00Z`);
const deDia = (fecha: Date) => fecha.toISOString().slice(0, 10);

function detallarUso(uso: Record<string, number>): string {
  return Object.entries(uso)
    .filter(([, cantidad]) => cantidad > 0)
    .map(([nombre, cantidad]) => `${nombre}: ${cantidad}`)
    .join(", ");
}

function exigirSinUso(uso: Record<string, number>, alternativa = "") {
  const detalle = detallarUso(uso);
  if (detalle) throw new ConflictException(`No se puede borrar porque está en uso (${detalle}).${alternativa}`);
}

@Injectable()
export class DatosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly admin: AdminService,
  ) {}

  listar(recurso: RecursoAdmin) {
    return this.recursos[recurso].listar();
  }

  async guardar(recurso: RecursoAdmin, id: string | null, datos: DatosAdmin[RecursoAdmin]) {
    const { guardar } = this.recursos[recurso] as Recurso<RecursoAdmin>;
    return { id: await this.traducirErrores(() => guardar(id, datos)) };
  }

  async eliminar(recurso: RecursoAdmin, id: string) {
    await this.traducirErrores(() => this.recursos[recurso].eliminar(id));
  }

  private async traducirErrores<T>(accion: () => Promise<T>): Promise<T> {
    try {
      return await accion();
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === "P2002") throw new ConflictException("Ya existe otro registro con esos datos.");
        if (e.code === "P2003") throw new BadRequestException("Uno de los datos elegidos ya no existe.");
        if (e.code === "P2025") throw new NotFoundException("El registro ya no existe.");
      }
      throw e;
    }
  }

  private readonly recursos: { [R in RecursoAdmin]: Recurso<R> } = {
    noticias: {
      listar: async () =>
        (await this.prisma.noticia.findMany({ orderBy: [{ fecha: "desc" }, { creadaEn: "desc" }] })).map(
          ({ creadaEn: _creadaEn, ...n }) => ({ ...n, fecha: deDia(n.fecha), hasta: n.hasta && deDia(n.hasta) }),
        ),
      guardar: async (id, datos) => {
        if (datos.hasta && datos.hasta < datos.fecha) {
          throw new BadRequestException("El último día no puede ser anterior a la fecha de publicación.");
        }
        const data = { ...datos, fecha: aDia(datos.fecha), hasta: datos.hasta && aDia(datos.hasta) };
        const { id: guardada } = id
          ? await this.prisma.noticia.update({ where: { id }, data })
          : await this.prisma.noticia.create({ data });
        return guardada;
      },
      eliminar: (id) => this.prisma.noticia.delete({ where: { id } }),
    },

    partidos: {
      listar: () => this.prisma.partidoPolitico.findMany({ orderBy: { nombre: "asc" } }),
      guardar: async (id, datos) => {
        const repetido = await this.prisma.partidoPolitico.findFirst({
          where: { nombre: { equals: datos.nombre, mode: "insensitive" }, id: id ? { not: id } : undefined },
        });
        if (repetido) throw new ConflictException("Ya existe un partido con ese nombre.");
        if (!id) return (await this.prisma.partidoPolitico.create({ data: datos })).id;

        const actual = await this.prisma.partidoPolitico.findUniqueOrThrow({ where: { id } });
        if (actual.nombre !== datos.nombre && esPartidoReconocido(actual.nombre)) {
          throw new BadRequestException(
            `No se puede renombrar "${actual.nombre}": sus candidaturas y elecciones ganadas se vinculan por ese nombre.`,
          );
        }
        await this.prisma.partidoPolitico.update({ where: { id }, data: datos });
        return id;
      },
      eliminar: async (id) => {
        const partido = await this.prisma.partidoPolitico.findUniqueOrThrow({
          where: { id },
          include: { _count: true },
        });
        if (esPartidoReconocido(partido.nombre)) {
          throw new ConflictException("No se puede borrar: tiene candidaturas y elecciones históricas vinculadas.");
        }
        exigirSinUso({
          candidatos: partido._count.candidatos,
          propuestas: partido._count.propuestas,
          "posturas del test": partido._count.posicionesAfinidad,
          "resultados de usuarios": partido._count.afinidadesUsuarios,
        });
        return this.prisma.partidoPolitico.delete({ where: { id } });
      },
    },

    candidatos: {
      listar: async () =>
        (
          await this.prisma.candidato.findMany({
            include: { elecciones: true },
            orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
          })
        ).map((c) => ({
          ...c,
          elecciones: c.elecciones.map(({ eleccionId, cargoId, ganador }) => ({ eleccionId, cargoId, ganador })),
        })),
      guardar: (id, { elecciones, ...datos }) =>
        this.prisma.$transaction(async (tx) => {
          const candidato = id
            ? await tx.candidato.update({ where: { id }, data: datos })
            : await tx.candidato.create({ data: datos });
          await tx.candidatoEleccion.deleteMany({ where: { candidatoId: candidato.id } });
          await tx.candidatoEleccion.createMany({
            data: elecciones.map((e) => ({ ...e, candidatoId: candidato.id })),
          });
          return candidato.id;
        }),
      eliminar: (id) => this.prisma.candidato.delete({ where: { id } }),
    },

    elecciones: {
      listar: async () =>
        (await this.prisma.eleccion.findMany({ orderBy: { fecha: "desc" } })).map((e) => ({
          ...e,
          fecha: deDia(e.fecha),
        })),
      guardar: async (id, datos) => {
        const fecha = aDia(datos.fecha);
        const data = { ...datos, fecha, anio: fecha.getUTCFullYear() };
        const guardada = id
          ? await this.prisma.eleccion.update({ where: { id }, data })
          : await this.prisma.eleccion.create({ data });
        return guardada.id;
      },
      eliminar: async (id) => {
        const { _count } = await this.prisma.eleccion.findUniqueOrThrow({ where: { id }, include: { _count: true } });
        exigirSinUso(
          {
            candidatos: _count.candidatos,
            preguntas: _count.preguntasAfinidad,
            "tests de usuarios": _count.testsAfinidad,
            eventos: _count.actividades,
          },
          " Podés desactivarla.",
        );
        return this.prisma.eleccion.delete({ where: { id } });
      },
    },

    cargos: {
      listar: () => this.prisma.cargo.findMany({ orderBy: { nombre: "asc" } }),
      guardar: async (id, datos) =>
        (id
          ? await this.prisma.cargo.update({ where: { id }, data: datos })
          : await this.prisma.cargo.create({ data: datos })
        ).id,
      eliminar: async (id) => {
        exigirSinUso(
          { candidatos: await this.prisma.candidatoEleccion.count({ where: { cargoId: id } }) },
          " Podés desactivarlo.",
        );
        return this.prisma.cargo.delete({ where: { id } });
      },
    },

    temas: {
      listar: () => this.prisma.tema.findMany({ orderBy: { nombre: "asc" } }),
      guardar: async (id, datos) =>
        (id
          ? await this.prisma.tema.update({ where: { id }, data: datos })
          : await this.prisma.tema.create({ data: datos })
        ).id,
      eliminar: async (id) => {
        const { _count } = await this.prisma.tema.findUniqueOrThrow({ where: { id }, include: { _count: true } });
        exigirSinUso({
          propuestas: _count.propuestaTemas,
          preguntas: _count.preguntas,
          "resultados de usuarios": _count.afinidadesPartidos,
          "usuarios que lo priorizan": _count.usuariosPrioridad,
        });
        return this.prisma.tema.delete({ where: { id } });
      },
    },

    propuestas: {
      listar: async () =>
        (
          await this.prisma.propuesta.findMany({
            include: { temas: true, versiones: { orderBy: { version: "desc" }, take: 1 } },
            orderBy: { titulo: "asc" },
          })
        ).map((p) => ({
          id: p.id,
          titulo: p.titulo,
          partidoId: p.partidoId,
          temaIds: p.temas.map((t) => t.temaId),
          descripcion: p.descripcionResumida,
          fuente: p.versiones[0]?.fuente ?? "",
          archivada: p.archivada,
        })),
      guardar: async (id, { temaIds, descripcion, fuente, ...datos }) => {
        const temas = { create: temaIds.map((temaId) => ({ temaId })) };
        if (!id) {
          const creada = await this.prisma.propuesta.create({
            data: {
              ...datos,
              descripcionResumida: descripcion,
              temas,
              versiones: { create: { version: 1, descripcion, fuente } },
            },
          });
          return creada.id;
        }
        const actual = await this.prisma.propuesta.findUniqueOrThrow({
          where: { id },
          include: { versiones: { orderBy: { version: "desc" }, take: 1 } },
        });
        await this.prisma.propuesta.update({ where: { id }, data: { ...datos, temas: { deleteMany: {}, ...temas } } });
        if (actual.descripcionResumida !== descripcion || actual.versiones[0]?.fuente !== fuente) {
          await this.admin.agregarVersionPropuesta(id, { descripcion, fuente });
        }
        return id;
      },
      eliminar: async (id) => {
        exigirSinUso(
          { "usuarios que la siguen": await this.prisma.favoritoPropuesta.count({ where: { propuestaId: id } }) },
          " Podés archivarla.",
        );
        return this.prisma.propuesta.delete({ where: { id } });
      },
    },

    preguntas: {
      listar: async () =>
        (
          await this.prisma.preguntaAfinidad.findMany({
            include: { opciones: { orderBy: { valor: "asc" } }, posicionesPartidos: true },
            orderBy: { texto: "asc" },
          })
        ).map((p) => ({
          id: p.id,
          texto: p.texto,
          eleccionId: p.eleccionId,
          temaId: p.temaId,
          opciones: p.opciones.map(({ id, texto, valor }) => ({ id, texto, valor })),
          posiciones: p.posicionesPartidos.map(({ partidoId, valor }) => ({ partidoId, valor })),
        })),
      guardar: async (id, { opciones, posiciones, ...datos }) => {
        const eleccion = await this.prisma.eleccion.findUnique({ where: { id: datos.eleccionId } });
        if (eleccion?.tipo !== "PRESIDENCIAL") {
          throw new BadRequestException("El test de afinidad solo existe para elecciones presidenciales.");
        }
        const posicionesPartidos = { create: posiciones.map(({ partidoId, valor }) => ({ partidoId, valor })) };
        if (!id) {
          const creada = await this.prisma.preguntaAfinidad.create({
            data: {
              ...datos,
              opciones: { create: opciones.map(({ texto, valor }) => ({ texto, valor })) },
              posicionesPartidos,
            },
          });
          return creada.id;
        }

        const actual = await this.prisma.preguntaAfinidad.findUniqueOrThrow({
          where: { id },
          include: { opciones: true, _count: { select: { respuestas: true } } },
        });
        const valorActual = new Map(actual.opciones.map((o) => [o.id, o.valor]));
        if (opciones.some((o) => o.id && !valorActual.has(o.id))) {
          throw new BadRequestException("Una de las opciones no es de esta pregunta.");
        }
        const conservadas = new Set(opciones.flatMap((o) => o.id ?? []));
        const cambiaElCalculo =
          actual.temaId !== datos.temaId ||
          actual.eleccionId !== datos.eleccionId ||
          actual.opciones.some((o) => !conservadas.has(o.id)) ||
          opciones.some((o) => o.id && valorActual.get(o.id) !== o.valor);
        if (actual._count.respuestas > 0 && cambiaElCalculo) {
          throw new ConflictException(
            "Ya hay usuarios que respondieron esta pregunta: se pueden corregir los textos y las posturas, pero no el tema, la elección ni los valores.",
          );
        }
        await this.prisma.preguntaAfinidad.update({
          where: { id },
          data: {
            ...datos,
            opciones: {
              deleteMany: { id: { notIn: [...conservadas] } },
              update: opciones
                .filter((o) => o.id)
                .map((o) => ({ where: { id: o.id }, data: { texto: o.texto, valor: o.valor } })),
              create: opciones.filter((o) => !o.id).map(({ texto, valor }) => ({ texto, valor })),
            },
            posicionesPartidos: { deleteMany: {}, ...posicionesPartidos },
          },
        });
        return id;
      },
      eliminar: async (id) => {
        exigirSinUso({
          "respuestas de usuarios": await this.prisma.respuestaTest.count({ where: { preguntaId: id } }),
        });
        return this.prisma.preguntaAfinidad.delete({ where: { id } });
      },
    },

    eventos: {
      listar: async () =>
        (
          await this.prisma.actividadPolitica.findMany({
            include: { participantes: { orderBy: { personaNombre: "asc" } } },
            orderBy: { fecha: "desc" },
          })
        ).map((a) => ({
          id: a.id,
          titulo: a.titulo,
          tipo: a.tipo,
          fecha: a.conHora ? DIA_ARGENTINA.format(a.fecha) : a.fecha.toISOString().slice(0, 10),
          hora: a.conHora ? HORA_ARGENTINA.format(a.fecha) : null,
          lugar: a.lugar,
          descripcion: a.descripcion,
          eleccionId: a.eleccionId,
          participantes: a.participantes.map(({ personaNombre, rol, candidatoId }) => ({
            personaNombre,
            rol,
            candidatoId,
          })),
          nivelFuente: a.nivelFuente,
          fuenteDescripcion: a.fuenteDescripcion,
          fuenteUrl: a.fuenteUrl,
        })),
      guardar: (id, { participantes, fecha, hora, ...datos }) =>
        this.prisma.$transaction(async (tx) => {
          const data = {
            ...datos,
            fecha: new Date(hora ? `${fecha}T${hora}:00-03:00` : `${fecha}T00:00:00Z`),
            conHora: !!hora,
          };
          const evento = id
            ? await tx.actividadPolitica.update({ where: { id }, data })
            : await tx.actividadPolitica.create({ data: { ...data, clave: `panel-${randomUUID()}` } });
          await tx.participanteActividad.deleteMany({
            where: { actividadId: evento.id, personaNombre: { notIn: participantes.map((p) => p.personaNombre) } },
          });
          for (const p of participantes) {
            await tx.participanteActividad.upsert({
              where: { actividadId_personaNombre: { actividadId: evento.id, personaNombre: p.personaNombre } },
              update: { rol: p.rol, candidatoId: p.candidatoId },
              create: { ...p, actividadId: evento.id },
            });
          }
          return evento.id;
        }),
      eliminar: (id) => this.prisma.actividadPolitica.delete({ where: { id } }),
    },
  };
}

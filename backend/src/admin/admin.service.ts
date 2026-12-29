import { BadRequestException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { CambioPendiente, EstadoCambio, Prisma, PrismaClient, Usuario } from "@prisma/client";
import type {
  AccionLoteCambios,
  CambioPendienteDetalle,
  CambioPendienteResumen,
  ResultadoLoteCambios,
} from "@civitas/shared";
import { PrismaService } from "../prisma/prisma.service";
import { FuentesService } from "../fuentes/fuentes.service";
import { APLICADORES, DESPUES_DE_APROBAR, ETIQUETA_TIPO_CAMBIO } from "../cambios/aplicadores";
import { deserializar } from "../cambios/cola-cambios.lib";
import { ejecutarImportador, IMPORTADORES } from "../cambios/importadores";
import { notificarPropuestaActualizada } from "../notificaciones/notificaciones.lib";
import { mapPropuesta } from "../propuestas/propuestas.mapper";

type CambioConUsuario = CambioPendiente & { resueltoPor: Pick<Usuario, "email"> | null };

function mapResumen(c: CambioConUsuario): CambioPendienteResumen {
  return {
    id: c.id,
    tipo: c.tipo,
    tipoEtiqueta: ETIQUETA_TIPO_CAMBIO[c.tipo] ?? c.tipo,
    clave: c.clave,
    fuente: c.fuente,
    resumen: c.resumen,
    estado: c.estado,
    error: c.error,
    creadoEn: c.creadoEn.toISOString(),
    actualizadoEn: c.actualizadoEn.toISOString(),
    resueltoEn: c.resueltoEn ? c.resueltoEn.toISOString() : null,
    resueltoPor: c.resueltoPor?.email ?? null,
  };
}

function mapDetalle(c: CambioConUsuario): CambioPendienteDetalle {
  return {
    ...mapResumen(c),
    datos: deserializar(c.datos),
    antes: c.antes ? deserializar<Record<string, unknown>>(c.antes) : null,
  };
}

const MAXIMO_LOTE = 500;

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);
  private readonly enEjecucion = new Set<string>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly fuentes: FuentesService,
  ) {}

  async resumen() {
    const [grupos, totalPendientes, totalErrores, alertasSinVer, reclamosSinResponder, fuentes] = await Promise.all([
      this.prisma.cambioPendiente.groupBy({
        by: ["fuente", "tipo"],
        where: { estado: "PENDIENTE" },
        _count: true,
        orderBy: { fuente: "asc" },
      }),
      this.prisma.cambioPendiente.count({ where: { estado: "PENDIENTE" } }),
      this.prisma.cambioPendiente.count({ where: { estado: "ERROR" } }),
      this.prisma.alertaImportador.count({ where: { vista: false } }),
      this.prisma.reclamo.count({ where: { respondidoEn: null } }),
      this.fuentes.listarEstado(),
    ]);
    return {
      totalPendientes,
      totalErrores,
      alertasSinVer,
      reclamosSinResponder,
      pendientesPorGrupo: grupos.map((g) => ({
        fuente: g.fuente,
        tipo: g.tipo,
        tipoEtiqueta: ETIQUETA_TIPO_CAMBIO[g.tipo] ?? g.tipo,
        cantidad: g._count,
      })),
      importadores: IMPORTADORES.map((i) => ({
        id: i.id,
        nombre: i.nombre,
        frecuencia: i.frecuencia,
        enEjecucion: this.enEjecucion.has(i.id),
      })),
      fuentes,
    };
  }

  async listarCambios(
    filtros: { estado?: EstadoCambio; fuente?: string; tipo?: string },
    pagina: number,
    porPagina: number,
  ) {
    const where: Prisma.CambioPendienteWhereInput = {
      estado: filtros.estado,
      fuente: filtros.fuente,
      tipo: filtros.tipo,
    };
    const [cambios, total] = await Promise.all([
      this.prisma.cambioPendiente.findMany({
        where,
        include: { resueltoPor: { select: { email: true } } },
        orderBy: { creadoEn: "desc" },
        skip: (pagina - 1) * porPagina,
        take: porPagina,
      }),
      this.prisma.cambioPendiente.count({ where }),
    ]);
    return { cambios: cambios.map(mapResumen), pagina, porPagina, total };
  }

  async obtenerCambio(id: string) {
    const cambio = await this.prisma.cambioPendiente.findUnique({
      where: { id },
      include: { resueltoPor: { select: { email: true } } },
    });
    if (!cambio) throw new NotFoundException("Cambio no encontrado.");
    return mapDetalle(cambio);
  }

  async aprobar(id: string, usuarioId: string) {
    const cambio = await this.prisma.cambioPendiente.findUnique({ where: { id } });
    if (!cambio) throw new NotFoundException("Cambio no encontrado.");
    if (cambio.estado !== "PENDIENTE" && cambio.estado !== "ERROR") {
      throw new BadRequestException(`El cambio ya está ${cambio.estado.toLowerCase()}.`);
    }
    const aplicar = APLICADORES[cambio.tipo];
    if (!aplicar) throw new BadRequestException(`No hay aplicador para el tipo "${cambio.tipo}".`);

    try {
      await this.prisma.$transaction((tx) => aplicar(tx as unknown as PrismaClient, deserializar(cambio.datos)), {
        timeout: 120_000,
      });
      await this.prisma.cambioPendiente.update({
        where: { id },
        data: { estado: "APROBADO", error: null, resueltoEn: new Date(), resueltoPorId: usuarioId },
      });
      await DESPUES_DE_APROBAR[cambio.tipo]?.(this.prisma, deserializar(cambio.datos)).catch((e) =>
        this.logger.error(`El cambio ${id} se aplicó, pero fallaron las notificaciones.`, e as Error),
      );
    } catch (error) {
      this.logger.error(`No se pudo aplicar el cambio ${id} (${cambio.tipo}).`, error as Error);
      await this.prisma.cambioPendiente.update({
        where: { id },
        data: { estado: "ERROR", error: (error as Error).message.slice(0, 2000) },
      });
    }
    return this.obtenerCambio(id);
  }

  async rechazar(id: string, usuarioId: string) {
    const cambio = await this.prisma.cambioPendiente.findUnique({ where: { id } });
    if (!cambio) throw new NotFoundException("Cambio no encontrado.");
    if (cambio.estado === "APROBADO") throw new BadRequestException("El cambio ya fue aprobado y aplicado.");
    await this.prisma.cambioPendiente.update({
      where: { id },
      data: { estado: "RECHAZADO", resueltoEn: new Date(), resueltoPorId: usuarioId },
    });
    return this.obtenerCambio(id);
  }

  async resolverEnLote(accion: AccionLoteCambios, usuarioId: string): Promise<ResultadoLoteCambios> {
    if (accion.accion !== "aprobar" && accion.accion !== "rechazar") {
      throw new BadRequestException('accion debe ser "aprobar" o "rechazar".');
    }
    const ids = accion.ids?.length
      ? accion.ids.slice(0, MAXIMO_LOTE)
      : (
          await this.prisma.cambioPendiente.findMany({
            where: { estado: "PENDIENTE", fuente: accion.fuente, tipo: accion.tipo },
            select: { id: true },
            orderBy: { creadoEn: "asc" },
            take: MAXIMO_LOTE,
          })
        ).map((c) => c.id);

    const resultado: ResultadoLoteCambios = { aprobados: 0, rechazados: 0, errores: 0 };
    for (const id of ids) {
      try {
        if (accion.accion === "rechazar") {
          await this.rechazar(id, usuarioId);
          resultado.rechazados++;
        } else if ((await this.aprobar(id, usuarioId)).estado === "APROBADO") {
          resultado.aprobados++;
        } else {
          resultado.errores++;
        }
      } catch {
        resultado.errores++;
      }
    }
    return resultado;
  }

  async agregarVersionPropuesta(propuestaId: string, input: { descripcion?: string; fuente?: string }) {
    const descripcion = input.descripcion?.trim();
    if (!descripcion) throw new BadRequestException("La descripción de la nueva versión es obligatoria.");
    const propuesta = await this.prisma.propuesta.findUnique({
      where: { id: propuestaId },
      include: { versiones: { orderBy: { version: "desc" }, take: 1 } },
    });
    if (!propuesta) throw new NotFoundException("Propuesta no encontrada.");

    const version = await this.prisma.$transaction(async (tx) => {
      const creada = await tx.propuestaVersion.create({
        data: {
          propuestaId,
          version: (propuesta.versiones[0]?.version ?? 0) + 1,
          descripcion,
          fuente: input.fuente?.trim() || null,
        },
      });
      await tx.propuesta.update({ where: { id: propuestaId }, data: { descripcionResumida: descripcion } });
      return creada;
    });
    await notificarPropuestaActualizada(this.prisma, version.id).catch((e) =>
      this.logger.error("Se guardó la versión, pero fallaron las notificaciones.", e as Error),
    );

    const actualizada = await this.prisma.propuesta.findUniqueOrThrow({
      where: { id: propuestaId },
      include: { versiones: true, temas: { include: { tema: true } } },
    });
    return mapPropuesta(actualizada);
  }

  async listarAlertas(soloSinVer: boolean) {
    const alertas = await this.prisma.alertaImportador.findMany({
      where: soloSinVer ? { vista: false } : undefined,
      orderBy: { creadoEn: "desc" },
      take: 100,
    });
    return alertas.map((a) => ({ ...a, creadoEn: a.creadoEn.toISOString() }));
  }

  async marcarAlertaVista(id: string) {
    await this.prisma.alertaImportador.updateMany({ where: { id }, data: { vista: true } });
  }

  async marcarTodasLasAlertasVistas() {
    await this.prisma.alertaImportador.updateMany({ where: { vista: false }, data: { vista: true } });
  }

  ejecutarImportador(id: string) {
    const importador = IMPORTADORES.find((i) => i.id === id);
    if (!importador) throw new NotFoundException("Importador no encontrado.");
    if (this.enEjecucion.has(id)) return { iniciado: false };

    this.enEjecucion.add(id);
    void ejecutarImportador(
      this.prisma,
      importador,
      "cola",
      (m) => this.logger.log(m),
      (m, e) => this.logger.error(m, e),
    ).finally(() => this.enEjecucion.delete(id));
    return { iniciado: true };
  }
}

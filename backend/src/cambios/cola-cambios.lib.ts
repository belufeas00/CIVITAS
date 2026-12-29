import { createHash } from "crypto";
import { Prisma, PrismaClient } from "@prisma/client";

export type DestinoImportacion = "directo" | "cola";

export function destinoDelCron(): DestinoImportacion {
  return process.env.IMPORTACION_DESTINO === "directo" ? "directo" : "cola";
}

export interface CambioPropuesto<T> {
  tipo: string;
  clave: string;
  fuente: string;
  resumen: string;
  datos: T;
  antes?: Record<string, unknown>;
}

export type Aplicador<T> = (prisma: PrismaClient, datos: T) => Promise<void>;

export function serializar(valor: unknown): Prisma.InputJsonValue {
  return JSON.parse(
    JSON.stringify(valor, function (this: Record<string, unknown>, clave: string, v: unknown) {
      const original = this[clave];
      return original instanceof Date ? { $fecha: original.toISOString() } : v;
    }),
  );
}

export function deserializar<T>(valor: Prisma.JsonValue): T {
  return JSON.parse(JSON.stringify(valor), (_clave, v) =>
    v && typeof v === "object" && !Array.isArray(v) && typeof v.$fecha === "string" && Object.keys(v).length === 1
      ? new Date(v.$fecha)
      : v,
  ) as T;
}

function hashDe(datos: Prisma.InputJsonValue): string {
  return createHash("sha1").update(JSON.stringify(datos)).digest("hex");
}

export type ResultadoEncolar = "nuevo" | "actualizado" | "sin-cambios" | "rechazado-antes";

export async function encolarCambio<T>(prisma: PrismaClient, cambio: CambioPropuesto<T>): Promise<ResultadoEncolar> {
  const datos = serializar(cambio.datos);
  const hashDatos = hashDe(datos);
  const existente = await prisma.cambioPendiente.findUnique({
    where: { tipo_clave: { tipo: cambio.tipo, clave: cambio.clave } },
  });

  const antes = cambio.antes ? serializar(cambio.antes) : Prisma.JsonNull;
  if (!existente) {
    await prisma.cambioPendiente.create({
      data: {
        tipo: cambio.tipo,
        clave: cambio.clave,
        fuente: cambio.fuente,
        resumen: cambio.resumen,
        datos,
        antes,
        hashDatos,
      },
    });
    return "nuevo";
  }
  if (existente.hashDatos === hashDatos) {
    return existente.estado === "RECHAZADO" ? "rechazado-antes" : "sin-cambios";
  }
  await prisma.cambioPendiente.update({
    where: { id: existente.id },
    data: {
      fuente: cambio.fuente,
      resumen: cambio.resumen,
      datos,
      antes,
      hashDatos,
      estado: "PENDIENTE",
      error: null,
      resueltoEn: null,
      resueltoPorId: null,
    },
  });
  return "actualizado";
}

export async function despachar<T>(
  prisma: PrismaClient,
  destino: DestinoImportacion,
  cambio: CambioPropuesto<T>,
  aplicar: Aplicador<T>,
): Promise<boolean> {
  if (destino === "directo") {
    await aplicar(prisma, cambio.datos);
    return true;
  }
  await encolarCambio(prisma, cambio);
  return false;
}

export async function clavesEnCola(prisma: PrismaClient, tipo: string): Promise<Set<string>> {
  const filas = await prisma.cambioPendiente.findMany({
    where: { tipo, estado: { in: ["PENDIENTE", "ERROR", "RECHAZADO"] } },
    select: { clave: true },
  });
  return new Set(filas.map((f) => f.clave));
}

export async function registrarAlertaImportador(
  prisma: PrismaClient,
  fuente: string,
  mensaje: string,
  error?: unknown,
) {
  const detalle =
    error instanceof Error ? `${error.message}\n${error.stack ?? ""}`.trim() : error ? String(error) : null;
  await prisma.alertaImportador.create({ data: { fuente, mensaje, detalle: detalle?.slice(0, 4000) ?? null } });
}

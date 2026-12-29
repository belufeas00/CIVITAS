import { Camara, Legislador, PrismaClient } from "@prisma/client";

export function limpiar(valor: string | undefined | null): string | null {
  const v = (valor ?? "").trim();
  return v.length > 0 ? v : null;
}

export function normalizarNombre(nombre: string): string {
  return nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toUpperCase();
}

const ALIAS_DISTRITO: Record<string, string> = {
  CABA: "CIUDAD DE BUENOS AIRES",
  "CIUDAD AUTONOMA DE BUENOS AIRES": "CIUDAD DE BUENOS AIRES",
  "CAPITAL FEDERAL": "CIUDAD DE BUENOS AIRES",
};

function normalizarDistrito(distrito: string): string {
  const limpio = normalizarNombre(distrito).replace(/\./g, "");
  return ALIAS_DISTRITO[limpio] ?? limpio;
}

export function distritosCoinciden(a: string | null, b: string | null): boolean {
  if (!a || !b) return true;
  return normalizarDistrito(a) === normalizarDistrito(b);
}

export interface DatosLegisladorVigente {
  camara: Camara;
  nombreCompleto: string;
  nombreNormalizado: string;
  bloque: string | null;
  distrito: string | null;
  personaId: string | null;
  fechaVoto: Date;
  mandatoHasta?: Date | null;
  partidoOAlianza?: string | null;
}

export function calcularCambiosLegislador(
  existente: Legislador,
  datos: DatosLegisladorVigente,
): Record<string, unknown> {
  const esMasReciente = !existente.bloqueActualDesde || datos.fechaVoto > existente.bloqueActualDesde;
  const cambios: Record<string, unknown> = {};
  if (esMasReciente) {
    if (existente.camara !== datos.camara) cambios.camara = datos.camara;
    if (existente.bloqueActual !== datos.bloque) cambios.bloqueActual = datos.bloque;
    if (existente.distrito !== datos.distrito) cambios.distrito = datos.distrito;
    if (existente.bloqueActualDesde?.getTime() !== datos.fechaVoto.getTime())
      cambios.bloqueActualDesde = datos.fechaVoto;
  }
  if (datos.personaId && !existente.personaIdOrigen) cambios.personaIdOrigen = datos.personaId;
  if (datos.mandatoHasta !== undefined && existente.mandatoHasta?.getTime() !== datos.mandatoHasta?.getTime()) {
    cambios.mandatoHasta = datos.mandatoHasta;
  }
  if (datos.partidoOAlianza !== undefined && existente.partidoOAlianza !== datos.partidoOAlianza) {
    cambios.partidoOAlianza = datos.partidoOAlianza;
  }
  return cambios;
}

export async function upsertLegisladorVigente(
  prisma: PrismaClient,
  datos: {
    camara: Camara;
    nombreCompleto: string;
    nombreNormalizado: string;
    bloque: string | null;
    distrito: string | null;
    personaId: string | null;
    fechaVoto: Date;
    mandatoHasta?: Date | null;
    partidoOAlianza?: string | null;
  },
): Promise<string> {
  const existente = await prisma.legislador.findUnique({ where: { nombreNormalizado: datos.nombreNormalizado } });

  if (!existente) {
    const creado = await prisma.legislador.create({
      data: {
        camara: datos.camara,
        nombreCompleto: datos.nombreCompleto,
        nombreNormalizado: datos.nombreNormalizado,
        bloqueActual: datos.bloque,
        bloqueActualDesde: datos.fechaVoto,
        distrito: datos.distrito,
        personaIdOrigen: datos.personaId,
        mandatoHasta: datos.mandatoHasta ?? null,
        partidoOAlianza: datos.partidoOAlianza ?? null,
      },
    });
    return creado.id;
  }

  const cambios = calcularCambiosLegislador(existente, datos);
  if (Object.keys(cambios).length > 0) {
    await prisma.legislador.update({ where: { id: existente.id }, data: cambios });
  }

  return existente.id;
}

export async function proponerLegisladorVigente(
  prisma: PrismaClient,
  fuente: string,
  datos: DatosLegisladorVigente,
): Promise<{
  tipo: string;
  clave: string;
  fuente: string;
  resumen: string;
  datos: DatosLegisladorVigente;
  antes?: Record<string, unknown>;
} | null> {
  const existente = await prisma.legislador.findUnique({ where: { nombreNormalizado: datos.nombreNormalizado } });
  const camara = datos.camara === "SENADO" ? "Senado" : "Diputados";
  if (!existente) {
    return {
      tipo: "legislador.vigente",
      clave: datos.nombreNormalizado,
      fuente,
      resumen: `Nuevo legislador (${camara}): ${datos.nombreCompleto} — ${datos.bloque ?? "sin bloque"}, ${datos.distrito ?? "sin distrito"}`,
      datos,
    };
  }
  const cambios = calcularCambiosLegislador(existente, datos);
  if (Object.keys(cambios).length === 0) return null;
  const antes = Object.fromEntries(Object.keys(cambios).map((k) => [k, existente[k as keyof Legislador]]));
  const descripcion = Object.keys(cambios).join(", ");
  return {
    tipo: "legislador.vigente",
    clave: datos.nombreNormalizado,
    fuente,
    resumen: `Actualización de ${existente.nombreCompleto} (${camara}): ${descripcion}`,
    datos,
    antes,
  };
}

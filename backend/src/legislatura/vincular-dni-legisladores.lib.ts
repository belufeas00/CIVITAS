import { Camara, Prisma, PrismaClient } from "@prisma/client";
import { distritosCoinciden, normalizarNombre } from "./texto.util";

const CARGO: Record<Camara, string> = { DIPUTADOS: "DIPUTADOS NACIONALES", SENADO: "SENADORES NACIONALES" };
const ANIOS_DE_MANDATO: Record<Camara, number> = { DIPUTADOS: 4, SENADO: 6 };

interface EnFunciones {
  nombreCompleto: string;
  camara: Camara;
  distrito: string | null;
  mandatoHasta: Date;
}

interface CandidaturaConDni {
  nombreCompleto: string;
  cargo: string;
  anio: number;
  distrito: string;
  dni: number | null;
}

const limpiarNombre = (n: string) => normalizarNombre(n.replace(/["“][^"”]*["”]/g, " ").replace(/[^\p{L}\s]/gu, " "));

function partes(nombreCompleto: string): { apellido: string; nombres: string[] } | null {
  const m =
    nombreCompleto.match(/^([^,]+),\s*(.+)$/) ?? nombreCompleto.match(/^(\p{Lu}[\p{Lu}'’\s-]+)\s(\p{Lu}\p{Ll}.*)$/u);
  if (!m) return null;
  return { apellido: limpiarNombre(m[1]), nombres: limpiarNombre(m[2]).split(" ").filter(Boolean) };
}

const distritoCorto = (d: string) => d.split(",")[0].replace(/^(S\.?|SGO\.?) DEL ESTERO$/i, "SANTIAGO DEL ESTERO");

export function dniPorCandidatura(legislador: EnFunciones, candidaturas: CandidaturaConDni[]): number | null {
  const buscado = partes(legislador.nombreCompleto);
  if (!buscado || !legislador.distrito) return null;
  const distrito = distritoCorto(legislador.distrito);
  const anio = legislador.mandatoHasta.getUTCFullYear() - ANIOS_DE_MANDATO[legislador.camara];
  const encontradas = candidaturas.filter((c) => {
    if (c.anio !== anio || c.cargo !== CARGO[legislador.camara] || !c.distrito) return false;
    if (!distritosCoinciden(distritoCorto(c.distrito), distrito)) return false;
    const candidato = partes(c.nombreCompleto);
    return (
      candidato?.apellido === buscado.apellido &&
      buscado.nombres.every((n) => candidato.nombres.some((x) => (n.length === 1 ? x.startsWith(n) : x === n)))
    );
  });
  const dnis = new Set(encontradas.map((c) => c.dni));
  return dnis.size === 1 ? [...dnis][0] : null;
}

async function unificar(tx: Prisma.TransactionClient, viejaId: string, nuevaId: string) {
  const vieja = await tx.legislador.findUniqueOrThrow({ where: { id: viejaId } });
  const nueva = await tx.legislador.findUniqueOrThrow({ where: { id: nuevaId } });
  const cambio = { where: { legisladorId: viejaId }, data: { legisladorId: nuevaId } };

  const votosNuevos = await tx.votoLegislador.findMany({
    where: { legisladorId: nuevaId },
    select: { votacionId: true },
  });
  await tx.votoLegislador.deleteMany({
    where: { legisladorId: viejaId, votacionId: { in: votosNuevos.map((v) => v.votacionId) } },
  });
  await tx.votoLegislador.updateMany(cambio);
  const favoritos = await tx.favoritoLegislador.findMany({
    where: { legisladorId: nuevaId },
    select: { usuarioId: true },
  });
  await tx.favoritoLegislador.deleteMany({
    where: { legisladorId: viejaId, usuarioId: { in: favoritos.map((f) => f.usuarioId) } },
  });
  await tx.favoritoLegislador.updateMany(cambio);

  await tx.candidatura.updateMany(cambio);
  await tx.cargoPublico.updateMany(cambio);
  await tx.participanteActividad.updateMany(cambio);
  await tx.trayectoriaPolitica.updateMany(cambio);
  await tx.legislador.delete({ where: { id: viejaId } });
  await tx.legislador.update({
    where: { id: nuevaId },
    data: {
      dni: vieja.dni,
      candidatoId: nueva.candidatoId ?? vieja.candidatoId,
      personaIdOrigen: nueva.personaIdOrigen ?? vieja.personaIdOrigen,
    },
  });
}

export interface ResultadoVinculacionDni {
  sinDni: number;
  vinculados: number;
  unificados: number;
  sinCoincidencia: string[];
}

export async function vincularDniDeLegisladores(
  prisma: PrismaClient,
  opciones: { log?: (mensaje: string) => void } = {},
): Promise<ResultadoVinculacionDni> {
  const log = opciones.log ?? (() => {});
  const resultado: ResultadoVinculacionDni = { sinDni: 0, vinculados: 0, unificados: 0, sinCoincidencia: [] };
  const [legisladores, candidaturas] = await Promise.all([
    prisma.legislador.findMany({ where: { dni: null, mandatoHasta: { gte: new Date() } } }),
    prisma.candidatura.findMany({ where: { cargo: { in: Object.values(CARGO) } } }),
  ]);
  resultado.sinDni = legisladores.length;

  for (const l of legisladores) {
    const dni = dniPorCandidatura({ ...l, mandatoHasta: l.mandatoHasta! }, candidaturas);
    if (!dni) {
      resultado.sinCoincidencia.push(l.nombreCompleto);
      continue;
    }
    const otra = await prisma.legislador.findUnique({ where: { dni } });
    if (otra?.mandatoHasta && otra.mandatoHasta >= new Date()) {
      resultado.sinCoincidencia.push(l.nombreCompleto);
      continue;
    }
    await prisma.$transaction(
      async (tx) => {
        if (otra) await unificar(tx, otra.id, l.id);
        else await tx.legislador.update({ where: { id: l.id }, data: { dni } });
        const vinculo = { where: { dni, legisladorId: null }, data: { legisladorId: l.id } };
        await tx.candidatura.updateMany(vinculo);
        await tx.trayectoriaPolitica.updateMany(vinculo);
        await tx.cargoPublico.updateMany(vinculo);
        await tx.participanteActividad.updateMany(vinculo);
      },
      { timeout: 60_000 },
    );
    resultado.vinculados++;
    if (otra) {
      resultado.unificados++;
      log(`  Unificadas: "${otra.nombreCompleto}" y "${l.nombreCompleto}".`);
    }
  }
  return resultado;
}

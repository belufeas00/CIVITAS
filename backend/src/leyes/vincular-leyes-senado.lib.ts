import { PrismaClient } from "@prisma/client";
import { clavesEnCola, DestinoImportacion, despachar } from "../cambios/cola-cambios.lib";
import { cargarComparador, elegirVotacion, textoDeLey, VotacionCandidata } from "./coincidencia-votacion";
import * as cheerio from "cheerio";
import {
  BASE,
  USER_AGENT,
  SesionSenado,
  iniciarSesionSenado,
  leerExpediente,
  leerReferencias,
  obtenerReferenciasActa,
  parsearFechaDDMMYYYY,
} from "./senado-parlamentaria.util";

const PAUSA_ENTRE_LEYES_MS = 300;
export const ANIO_DESDE_VINCULACION = 2005;
const MAX_EXPEDIENTES_POR_LEY = 5;
const DIAS_LIMITE_REINTENTO = 60;
const MS_POR_DIA = 86_400_000;

function esperar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface FilaBusqueda {
  expedienteUrl: string;
  expediente: string;
  extracto: string;
}

async function buscarExpedientesPorLey(sesion: SesionSenado, numeroLey: string): Promise<FilaBusqueda[]> {
  const res = await fetch(`${BASE}/parlamentario/parlamentaria/ley`, {
    method: "POST",
    headers: {
      "User-Agent": USER_AGENT,
      Cookie: sesion.cookie,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ "busqueda_proyectos[ley]": numeroLey, "busqueda_proyectos[_token]": sesion.token }),
  });
  if (!res.ok) throw new Error(`Búsqueda por ley ${numeroLey} falló: HTTP ${res.status}`);
  const $ = cheerio.load(await res.text());
  const filas: FilaBusqueda[] = [];
  $('table[summary="Listado de Proyectos"] tbody tr').each((_, tr) => {
    const link = $(tr).find("td").first().find("a");
    const href = link.attr("href");
    if (!href) return;
    filas.push({
      expedienteUrl: href,
      expediente: link.attr("rel")?.replace(/^Expediente\s*/i, "") ?? "",
      extracto: $(tr).find("td").last().text().replace(/\s+/g, " ").trim(),
    });
  });
  return filas.slice(0, MAX_EXPEDIENTES_POR_LEY);
}

interface FichaExpediente {
  fechaSancionSenado: Date | null;
  numeroLeyFinal: string | null;
  referencias: string[];
}

async function obtenerFichaExpediente(sesion: SesionSenado, expedienteUrl: string): Promise<FichaExpediente> {
  const res = await fetch(`${BASE}${expedienteUrl}`, { headers: { "User-Agent": USER_AGENT, Cookie: sesion.cookie } });
  if (!res.ok) throw new Error(`No se pudo abrir la ficha del expediente ${expedienteUrl}: HTTP ${res.status}`);
  const $ = cheerio.load(await res.text());

  let fechaSancionSenado: Date | null = null;
  let numeroLeyFinal: string | null = null;

  $("table[summary]").each((_, tabla) => {
    const resumenAttr = $(tabla).attr("summary") ?? "";
    const encabezado = $(tabla).find("thead th").first().text().trim();
    const etiquetaCamara = resumenAttr === "Resoluciones" ? encabezado : resumenAttr;

    const filas = $(tabla)
      .find("tbody td")
      .toArray()
      .map((td) => $(td).text().replace(/\s+/g, " ").trim());

    if (etiquetaCamara === "SENADO") {
      const fila = filas.find((f) => f.startsWith("FECHA DE SANCION"));
      if (fila) fechaSancionSenado = parsearFechaDDMMYYYY(fila);
    }
    if (resumenAttr === "SANCION DE LEY") {
      const fila = filas.find((f) => f.startsWith("NUMERO DE LEY"));
      if (fila) numeroLeyFinal = fila.replace(/^NUMERO DE LEY:\s*/i, "").trim();
    }
  });

  const expediente = leerExpediente(expedienteUrl);
  const ordenes = leerReferencias($, "table").filter((r) => r.startsWith("OD-"));
  return { fechaSancionSenado, numeroLeyFinal, referencias: expediente ? [expediente, ...ordenes] : ordenes };
}

const comoDiaLocal = (f: Date) => new Date(f.getUTCFullYear(), f.getUTCMonth(), f.getUTCDate());

function seDioPorVencido(fechaSancion: Date | null): boolean {
  if (!fechaSancion) return true;
  const diasTranscurridos = (Date.now() - fechaSancion.getTime()) / MS_POR_DIA;
  return diasTranscurridos > DIAS_LIMITE_REINTENTO;
}

export interface ResultadoVinculacionLeyes {
  procesadas: number;
  conExpediente: number;
  conVotacionVinculada: number;
  sinResultadoDefinitivo: number;
  pendientesDeReintentar: number;
  errores: number;
}

export const TIPO_CAMBIO_VINCULO_SENADO = "senado.vinculo-ley";

export interface DatosVinculoLeySenado {
  leyId: string;
  numeroLey: string;
  expedienteSenado: string | null;
  fechaSancionSenado: Date | null;
  extractoSenado: string | null;
  votacionSenadoId: string | null;
  votacionSenadoConfirmada: boolean;
}

export async function guardarVinculoLeySenado(prisma: PrismaClient, datos: DatosVinculoLeySenado) {
  await prisma.ley.update({
    where: { id: datos.leyId },
    data: {
      expedienteSenado: datos.expedienteSenado,
      fechaSancionSenado: datos.fechaSancionSenado,
      extractoSenado: datos.extractoSenado,
      votacionSenadoId: datos.votacionSenadoId,
      votacionSenadoConfirmada: datos.votacionSenadoConfirmada,
    },
  });
}

export async function vincularLeyesConSenado(
  prisma: PrismaClient,
  opciones: { limite?: number; destino?: DestinoImportacion; log?: (mensaje: string) => void } = {},
): Promise<ResultadoVinculacionLeyes> {
  const limite = opciones.limite ?? 150;
  const destino = opciones.destino ?? "directo";
  const log = opciones.log ?? (() => {});

  const enCola = destino === "cola" ? [...(await clavesEnCola(prisma, TIPO_CAMBIO_VINCULO_SENADO))] : [];

  const leyes = await prisma.ley.findMany({
    where: {
      id: enCola.length > 0 ? { notIn: enCola } : undefined,
      tipoNorma: "Ley",
      vinculacionSenadoIntentadaEn: null,
      fechaSancion: { gte: new Date(`${ANIO_DESDE_VINCULACION}-01-01`) },
    },
    orderBy: { fechaSancion: "desc" },
    take: limite,
  });

  if (leyes.length === 0) {
    log("No hay leyes pendientes de vincular con el Senado.");
    return {
      procesadas: 0,
      conExpediente: 0,
      conVotacionVinculada: 0,
      sinResultadoDefinitivo: 0,
      pendientesDeReintentar: 0,
      errores: 0,
    };
  }

  log(`Vinculando ${leyes.length} ley(es) con expedientes/votaciones del Senado...`);
  const sesion = await iniciarSesionSenado();
  const comparar = await cargarComparador(prisma);

  const referenciasPorActa = new Map<string, string[]>();
  const candidatasDe = async (fechas: Date[]): Promise<VotacionCandidata[]> => {
    const dias = fechas.flatMap((f) => [f, new Date(f.getFullYear(), f.getMonth(), f.getDate() - 1)]);
    const votaciones = await prisma.votacion.findMany({ where: { camara: "SENADO", fecha: { in: dias } } });
    for (const { actaIdOrigen } of votaciones) {
      if (referenciasPorActa.has(actaIdOrigen)) continue;
      await esperar(PAUSA_ENTRE_LEYES_MS);
      referenciasPorActa.set(actaIdOrigen, await obtenerReferenciasActa(actaIdOrigen));
    }
    return votaciones.map((v) => ({ ...v, referencias: referenciasPorActa.get(v.actaIdOrigen)! }));
  };

  let conExpediente = 0;
  let conVotacionVinculada = 0;
  let sinResultadoDefinitivo = 0;
  let pendientesDeReintentar = 0;
  let errores = 0;

  for (const ley of leyes) {
    await esperar(PAUSA_ENTRE_LEYES_MS);
    const numeroLey = ley.numeroNorma.replace(/\D/g, "");
    if (!numeroLey) {
      await prisma.ley.update({ where: { id: ley.id }, data: { vinculacionSenadoIntentadaEn: new Date() } });
      sinResultadoDefinitivo++;
      continue;
    }

    let filas: FilaBusqueda[];
    try {
      filas = await buscarExpedientesPorLey(sesion, numeroLey);
    } catch (error) {
      log(`  Ley ${numeroLey}: error transitorio buscando expediente — ${(error as Error).message}`);
      errores++;
      continue;
    }

    if (filas.length === 0) {
      if (seDioPorVencido(ley.fechaSancion)) {
        await prisma.ley.update({ where: { id: ley.id }, data: { vinculacionSenadoIntentadaEn: new Date() } });
        sinResultadoDefinitivo++;
      } else {
        pendientesDeReintentar++;
      }
      continue;
    }

    let fichas: { fila: FilaBusqueda; ficha: FichaExpediente }[] = [];
    let candidatas: VotacionCandidata[] = [];
    try {
      for (const fila of filas) {
        await esperar(PAUSA_ENTRE_LEYES_MS);
        fichas.push({ fila, ficha: await obtenerFichaExpediente(sesion, fila.expedienteUrl) });
      }
      const validadas = fichas.filter((f) => f.ficha.numeroLeyFinal === numeroLey);
      fichas = validadas.length > 0 ? validadas : fichas.filter((f) => !f.ficha.numeroLeyFinal).slice(0, 1);
      const fechas = fichas.flatMap((f) => f.ficha.fechaSancionSenado ?? []);
      candidatas = await candidatasDe(ley.fechaSancion ? [...fechas, comoDiaLocal(ley.fechaSancion)] : fechas);
    } catch (error) {
      log(`  Ley ${numeroLey}: error transitorio consultando el Senado — ${(error as Error).message}`);
      errores++;
      continue;
    }

    if (fichas.length === 0) {
      log(`  Ley ${numeroLey}: el Senado asocia sus expedientes a otra ley, se descartan.`);
      if (seDioPorVencido(ley.fechaSancion)) {
        await prisma.ley.update({ where: { id: ley.id }, data: { vinculacionSenadoIntentadaEn: new Date() } });
        sinResultadoDefinitivo++;
      } else {
        pendientesDeReintentar++;
      }
      continue;
    }

    conExpediente++;

    const { fila, ficha } = fichas[0];
    const elegida = elegirVotacion(
      comparar,
      { texto: textoDeLey(ley, fila.extracto), referencias: fichas.flatMap((f) => f.ficha.referencias) },
      candidatas,
    );
    const votacionSenadoId = elegida?.id ?? null;
    const votacionSenadoConfirmada = elegida?.confirmada ?? false;

    const definitivo = votacionSenadoId !== null || seDioPorVencido(ley.fechaSancion);
    if (votacionSenadoId) conVotacionVinculada++;
    else if (definitivo) sinResultadoDefinitivo++;
    else pendientesDeReintentar++;

    await despachar(
      prisma,
      destino,
      {
        tipo: TIPO_CAMBIO_VINCULO_SENADO,
        clave: ley.id,
        fuente: "senado_vinculo_leyes",
        resumen:
          `Ley ${numeroLey} ↔ expediente ${fila.expediente || "?"} del Senado` +
          (votacionSenadoId
            ? " (con votación nominal vinculada" + (votacionSenadoConfirmada ? ")" : ", sin confirmar)")
            : " (sin votación nominal encontrada)"),
        datos: {
          leyId: ley.id,
          numeroLey,
          expedienteSenado: fila.expediente || null,
          fechaSancionSenado: ficha.fechaSancionSenado,
          extractoSenado: fila.extracto || null,
          votacionSenadoId,
          votacionSenadoConfirmada,
        },
      },
      guardarVinculoLeySenado,
    );
    await prisma.ley.update({
      where: { id: ley.id },
      data: { vinculacionSenadoIntentadaEn: definitivo ? new Date() : null },
    });
  }

  const resultado: ResultadoVinculacionLeyes = {
    procesadas: leyes.length,
    conExpediente,
    conVotacionVinculada,
    sinResultadoDefinitivo,
    pendientesDeReintentar,
    errores,
  };
  log(
    `Listo. Procesadas: ${resultado.procesadas}. Con expediente: ${resultado.conExpediente}. ` +
      `Vinculadas a una votación: ${resultado.conVotacionVinculada}. Sin resultado definitivo: ${resultado.sinResultadoDefinitivo}. ` +
      `Pendientes de reintentar: ${resultado.pendientesDeReintentar}. Errores transitorios: ${resultado.errores}.`,
  );
  return resultado;
}

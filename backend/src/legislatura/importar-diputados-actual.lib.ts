import { PrismaClient } from "@prisma/client";
import * as cheerio from "cheerio";
import { limpiar, normalizarNombre, upsertLegisladorVigente, proponerLegisladorVigente } from "./texto.util";
import { DestinoImportacion, encolarCambio } from "../cambios/cola-cambios.lib";

const URL_NOMINA = "https://www.hcdn.gob.ar/diputados/index.html";
const USER_AGENT = "Mozilla/5.0 (compatible; CivitasBot/1.0; +https://github.com/)";

function parsearFechaMandato(ddmmyyyy: string): Date | null {
  const m = ddmmyyyy.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const [, dia, mes, anio] = m;
  return new Date(Number(anio), Number(mes) - 1, Number(dia));
}

export interface ResultadoImportacionNomina {
  procesados: number;
  actualizados: number;
  omitidos: number;
}

export async function importarNominaDiputadosActual(
  prisma: PrismaClient,
  opciones: { destino?: DestinoImportacion; log?: (mensaje: string) => void } = {},
): Promise<ResultadoImportacionNomina> {
  const log = opciones.log ?? (() => {});
  const destino = opciones.destino ?? "directo";

  log("Descargando nómina actual de diputados desde hcdn.gob.ar...");
  const res = await fetch(URL_NOMINA, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`No se pudo descargar la nómina de diputados: HTTP ${res.status}`);
  const $ = cheerio.load(await res.text());

  let procesados = 0;
  let actualizados = 0;
  let omitidos = 0;

  const filas = $("#tablaDiputados tbody tr").toArray();
  log(`${filas.length} diputados encontrados en la nómina.`);

  for (const tr of filas) {
    const tds = $(tr).find("td");
    if (tds.length < 6) {
      omitidos++;
      continue;
    }
    const nombreOriginal = $(tds[1]).find("a").first().text().replace(/\s+/g, " ").trim();
    const distrito = limpiar($(tds[2]).text());
    const bloque = limpiar($(tds[3]).text());
    const inicioMandato = parsearFechaMandato($(tds[5]).text());
    const finMandato = parsearFechaMandato($(tds[6]).text());

    if (!nombreOriginal || !bloque || !inicioMandato) {
      omitidos++;
      continue;
    }

    const datos = {
      camara: "DIPUTADOS" as const,
      nombreCompleto: nombreOriginal,
      nombreNormalizado: normalizarNombre(nombreOriginal.replace(",", "")),
      bloque,
      distrito,
      personaId: null,
      fechaVoto: inicioMandato,
      mandatoHasta: finMandato,
    };
    procesados++;
    if (destino === "directo") {
      await upsertLegisladorVigente(prisma, datos);
      actualizados++;
    } else {
      const propuesta = await proponerLegisladorVigente(prisma, "hcdn_nomina", datos);
      if (propuesta) {
        await encolarCambio(prisma, propuesta);
        actualizados++;
      }
    }
  }

  const resultado: ResultadoImportacionNomina = { procesados, actualizados, omitidos };
  log(`Listo. Diputados procesados: ${resultado.procesados}. Filas omitidas: ${resultado.omitidos}.`);
  return resultado;
}

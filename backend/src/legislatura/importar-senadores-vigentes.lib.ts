import { PrismaClient } from "@prisma/client";
import { limpiar, normalizarNombre, upsertLegisladorVigente, proponerLegisladorVigente } from "./texto.util";
import { DestinoImportacion, encolarCambio } from "../cambios/cola-cambios.lib";

const URL_VIGENTES = "https://www.senado.gob.ar/micrositios/DatosAbiertos/ExportarListadoSenadores/json";
const USER_AGENT = "Mozilla/5.0 (compatible; CivitasBot/1.0; +https://github.com/)";

interface FilaSenadorVigente {
  ID: string;
  BLOQUE: string;
  APELLIDO: string;
  NOMBRE: string;
  PROVINCIA: string;
  "PARTIDO O ALIANZA": string;
  D_LEGAL: string;
  C_LEGAL: string;
}

function parsearFechaIso(iso: string | undefined | null): Date | null {
  if (!iso) return null;
  const m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const [, anio, mes, dia] = m;
  return new Date(Number(anio), Number(mes) - 1, Number(dia));
}

export interface ResultadoImportacionSenadoresVigentes {
  procesados: number;
  omitidos: number;
}

export async function importarSenadoresVigentes(
  prisma: PrismaClient,
  opciones: { destino?: DestinoImportacion; log?: (mensaje: string) => void } = {},
): Promise<ResultadoImportacionSenadoresVigentes> {
  const log = opciones.log ?? (() => {});
  const destino = opciones.destino ?? "directo";

  log("Descargando listado de senadores vigentes desde senado.gob.ar...");
  const res = await fetch(URL_VIGENTES, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`No se pudo descargar el listado de senadores vigentes: HTTP ${res.status}`);
  const json = (await res.json()) as { table: { rows: FilaSenadorVigente[] } };
  const filas = json.table.rows;
  log(`${filas.length} senadores encontrados en el listado vigente.`);

  let procesados = 0;
  let omitidos = 0;

  for (const fila of filas) {
    const apellido = limpiar(fila.APELLIDO);
    const nombre = limpiar(fila.NOMBRE);
    const bloque = limpiar(fila.BLOQUE);
    const inicioMandato = parsearFechaIso(fila.D_LEGAL);
    const finMandato = parsearFechaIso(fila.C_LEGAL);

    if (!apellido || !nombre || !bloque || !inicioMandato) {
      omitidos++;
      continue;
    }

    const nombreCompleto = `${apellido}, ${nombre}`;
    const datos = {
      camara: "SENADO" as const,
      nombreCompleto,
      nombreNormalizado: normalizarNombre(nombreCompleto),
      bloque,
      distrito: limpiar(fila.PROVINCIA),
      personaId: limpiar(fila.ID),
      fechaVoto: inicioMandato,
      mandatoHasta: finMandato,
      partidoOAlianza: limpiar(fila["PARTIDO O ALIANZA"]),
    };
    if (destino === "directo") {
      await upsertLegisladorVigente(prisma, datos);
    } else {
      const propuesta = await proponerLegisladorVigente(prisma, "senado_nomina", datos);
      if (propuesta) await encolarCambio(prisma, propuesta);
    }
    procesados++;
  }

  const resultado: ResultadoImportacionSenadoresVigentes = { procesados, omitidos };
  log(`Listo. Senadores procesados: ${resultado.procesados}. Filas omitidas: ${resultado.omitidos}.`);
  return resultado;
}

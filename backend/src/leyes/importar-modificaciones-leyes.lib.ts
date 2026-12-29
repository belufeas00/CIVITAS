import { PrismaClient, TipoRelacionLey } from "@prisma/client";
import { clavesEnCola, DestinoImportacion, despachar } from "../cambios/cola-cambios.lib";
import { parse } from "csv-parse";
import { Readable } from "stream";
import AdmZip = require("adm-zip");

const URL_MODIFICADAS =
  "https://datos.jus.gob.ar/dataset/d9a963ea-8b1d-4ca3-9dd9-07a4773e8c23/resource/0c4fdafe-f4e8-4ac2-bc2e-acf50c27066d/download/base-complementaria-infoleg-normas-modificadas.zip";
const URL_MODIFICATORIAS =
  "https://datos.jus.gob.ar/dataset/d9a963ea-8b1d-4ca3-9dd9-07a4773e8c23/resource/dea3c247-5a5d-408f-a224-39ae0f8eb371/download/base-complementaria-infoleg-normas-modificatorias.zip";

interface FilaRelacion {
  id_norma_modificada: string;
  id_norma_modificatoria: string;
  tipo_norma: string;
  nro_norma: string;
  clase_norma: string;
  organismo_origen: string;
  fecha_boletin: string;
  titulo_sumario: string;
  titulo_resumido: string;
}

function vacioANull(valor: string | undefined): string | null {
  const limpio = (valor ?? "").trim();
  return limpio === "" ? null : limpio;
}

function parseFecha(valor: string | undefined): Date | null {
  const limpio = vacioANull(valor);
  if (!limpio) return null;
  const fecha = new Date(`${limpio}T00:00:00Z`);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function parseEntero(valor: string | undefined): number | null {
  const limpio = vacioANull(valor);
  if (!limpio) return null;
  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : null;
}

async function descargarCsvDelZip(url: string, log: (mensaje: string) => void): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo descargar ${url}: HTTP ${res.status}.`);
  const zipBuffer = Buffer.from(await res.arrayBuffer());
  const zip = new AdmZip(zipBuffer);
  const entrada = zip.getEntries().find((e) => /\.csv$/i.test(e.entryName));
  if (!entrada) throw new Error(`El ZIP ${url} no contiene ningún archivo .csv.`);
  const csvBuffer = entrada.getData();
  log(`  CSV extraído: ${entrada.entryName} (${(csvBuffer.length / 1_000_000).toFixed(1)} MB).`);
  return csvBuffer;
}

export interface ResultadoImportacionModificacionesLeyes {
  filasModificadas: number;
  filasModificatorias: number;
  relacionesGuardadas: number;
  omitidasSinLeyPropia: number;
}

export const TIPO_CAMBIO_MODIFICACION = "infoleg.modificacion";

export interface DatosModificacionLey {
  leyId: string;
  tipo: TipoRelacionLey;
  otraNormaIdOrigen: number;
  otraLeyId: string | null;
  otroTipoNorma: string;
  otroNumeroNorma: string;
  otraClaseNorma: string | null;
  otroOrganismoOrigen: string | null;
  otraFechaBoletin: Date | null;
  otroTituloResumido: string | null;
  otroTituloSumario: string | null;
}

export async function guardarModificacionLey(prisma: PrismaClient, datos: DatosModificacionLey) {
  const { leyId, tipo, otraNormaIdOrigen, ...resto } = datos;
  await prisma.leyModificacion.upsert({
    where: { leyId_tipo_otraNormaIdOrigen: { leyId, tipo, otraNormaIdOrigen } },
    update: resto,
    create: datos,
  });
}

export async function importarModificacionesLeyes(
  prisma: PrismaClient,
  opciones: { destino?: DestinoImportacion; log?: (mensaje: string) => void } = {},
): Promise<ResultadoImportacionModificacionesLeyes> {
  const log = opciones.log ?? (() => {});
  const destino = opciones.destino ?? "directo";
  const resultado: ResultadoImportacionModificacionesLeyes = {
    filasModificadas: 0,
    filasModificatorias: 0,
    relacionesGuardadas: 0,
    omitidasSinLeyPropia: 0,
  };

  const leyes = await prisma.ley.findMany({
    select: { id: true, idNormaOrigen: true, tipoNorma: true, numeroNorma: true },
  });
  const leyIdPorIdNormaOrigen = new Map(leyes.map((l) => [l.idNormaOrigen, l.id]));
  const nombrePorLeyId = new Map(leyes.map((l) => [l.id, `${l.tipoNorma} ${l.numeroNorma}`]));

  const existentes = new Set<string>();
  let enCola = new Set<string>();
  if (destino === "cola") {
    for (const r of await prisma.leyModificacion.findMany({
      select: { leyId: true, tipo: true, otraNormaIdOrigen: true },
    })) {
      existentes.add(`${r.leyId}|${r.tipo}|${r.otraNormaIdOrigen}`);
    }
    enCola = await clavesEnCola(prisma, TIPO_CAMBIO_MODIFICACION);
  }
  log(`  ${leyIdPorIdNormaOrigen.size} leyes propias en memoria para cruzar.`);

  async function procesarArchivo(
    url: string,
    tipo: TipoRelacionLey,
    columnaPropia: "id_norma_modificada" | "id_norma_modificatoria",
  ): Promise<{ filas: number; guardadas: number; omitidas: number }> {
    const csvBuffer = await descargarCsvDelZip(url, log);
    const columnaOtra = columnaPropia === "id_norma_modificada" ? "id_norma_modificatoria" : "id_norma_modificada";

    let filas = 0;
    let guardadas = 0;
    let omitidas = 0;

    const parser = Readable.from(csvBuffer).pipe(
      parse({ columns: true, bom: true, relax_quotes: true, skip_empty_lines: true }),
    );

    for await (const fila of parser as AsyncIterable<FilaRelacion>) {
      filas++;
      const idPropio = parseEntero(fila[columnaPropia]);
      const idOtra = parseEntero(fila[columnaOtra]);
      if (idPropio === null || idOtra === null) {
        omitidas++;
        continue;
      }

      const leyId = leyIdPorIdNormaOrigen.get(idPropio);
      if (!leyId) {
        omitidas++;
        continue;
      }

      const datos: DatosModificacionLey = {
        leyId,
        tipo,
        otraNormaIdOrigen: idOtra,
        otraLeyId: leyIdPorIdNormaOrigen.get(idOtra) ?? null,
        otroTipoNorma: fila.tipo_norma,
        otroNumeroNorma: vacioANull(fila.nro_norma) ?? "S/N",
        otraClaseNorma: vacioANull(fila.clase_norma),
        otroOrganismoOrigen: vacioANull(fila.organismo_origen),
        otraFechaBoletin: parseFecha(fila.fecha_boletin),
        otroTituloResumido: vacioANull(fila.titulo_resumido),
        otroTituloSumario: vacioANull(fila.titulo_sumario),
      };
      const clave = `${leyId}|${tipo}|${idOtra}`;
      if (destino === "cola" && (existentes.has(clave) || enCola.has(clave))) continue;
      const otra = `${datos.otroTipoNorma} ${datos.otroNumeroNorma}`;
      await despachar(
        prisma,
        destino,
        {
          tipo: TIPO_CAMBIO_MODIFICACION,
          clave,
          fuente: "infoleg_modificaciones",
          resumen:
            tipo === TipoRelacionLey.MODIFICADA_POR
              ? `${nombrePorLeyId.get(leyId)} fue modificada por ${otra}`
              : `${nombrePorLeyId.get(leyId)} modifica a ${otra}`,
          datos,
        },
        guardarModificacionLey,
      );
      guardadas++;
    }

    return { filas, guardadas, omitidas };
  }

  log("Descargando/procesando Base Complementaria de Normas Modificadas...");
  const modificadas = await procesarArchivo(URL_MODIFICADAS, TipoRelacionLey.MODIFICADA_POR, "id_norma_modificada");
  resultado.filasModificadas = modificadas.filas;
  resultado.relacionesGuardadas += modificadas.guardadas;
  resultado.omitidasSinLeyPropia += modificadas.omitidas;
  log(`  ${modificadas.filas} filas, ${modificadas.guardadas} relaciones MODIFICADA_POR guardadas.`);

  log("Descargando/procesando Base Complementaria de Normas Modificatorias...");
  const modificatorias = await procesarArchivo(
    URL_MODIFICATORIAS,
    TipoRelacionLey.MODIFICA_A,
    "id_norma_modificatoria",
  );
  resultado.filasModificatorias = modificatorias.filas;
  resultado.relacionesGuardadas += modificatorias.guardadas;
  resultado.omitidasSinLeyPropia += modificatorias.omitidas;
  log(`  ${modificatorias.filas} filas, ${modificatorias.guardadas} relaciones MODIFICA_A guardadas.`);

  return resultado;
}

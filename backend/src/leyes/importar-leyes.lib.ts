import { PrismaClient } from "@prisma/client";
import { clavesEnCola, DestinoImportacion, despachar } from "../cambios/cola-cambios.lib";
import { parse } from "csv-parse";
import { Readable } from "stream";
import AdmZip = require("adm-zip");

const URL_ZIP =
  "https://datos.jus.gob.ar/dataset/d9a963ea-8b1d-4ca3-9dd9-07a4773e8c23/resource/bf0ec116-ad4e-4572-a476-e57167a84403/download/base-infoleg-normativa-nacional.zip";

const TIPOS_INCLUIDOS = new Set(["Ley", "Decreto/Ley"]);

interface FilaInfoleg {
  id_norma: string;
  tipo_norma: string;
  numero_norma: string;
  clase_norma: string;
  organismo_origen: string;
  fecha_sancion: string;
  numero_boletin: string;
  fecha_boletin: string;
  pagina_boletin: string;
  titulo_resumido: string;
  titulo_sumario: string;
  texto_resumido: string;
  observaciones: string;
  texto_original: string;
  texto_actualizado: string;
  modificada_por: string;
  modifica_a: string;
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

export interface ResultadoImportacionLeyes {
  procesadas: number;
  omitidas: number;
}

export const TIPO_CAMBIO_LEY = "infoleg.ley";

export interface DatosLeyInfoleg {
  idNormaOrigen: number;
  tipoNorma: string;
  numeroNorma: string;
  claseNorma: string | null;
  organismoOrigen: string | null;
  fechaSancion: Date | null;
  numeroBoletin: number | null;
  fechaBoletin: Date | null;
  paginaBoletin: number | null;
  tituloResumido: string | null;
  tituloSumario: string | null;
  textoResumido: string | null;
  observaciones: string | null;
  textoOriginalUrl: string | null;
  textoActualizadoUrl: string | null;
  modificadaPorCount: number;
  modificaACount: number;
}

const CAMPOS_INFOLEG = [
  "tipoNorma",
  "numeroNorma",
  "claseNorma",
  "organismoOrigen",
  "fechaSancion",
  "numeroBoletin",
  "fechaBoletin",
  "paginaBoletin",
  "tituloResumido",
  "tituloSumario",
  "textoResumido",
  "observaciones",
  "textoOriginalUrl",
  "textoActualizadoUrl",
  "modificadaPorCount",
  "modificaACount",
] as const;

function mismoValor(a: unknown, b: unknown): boolean {
  if (a instanceof Date || b instanceof Date) {
    return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
  }
  return (a ?? null) === (b ?? null);
}

export async function guardarLeyInfoleg(prisma: PrismaClient, { idNormaOrigen, ...datos }: DatosLeyInfoleg) {
  await prisma.ley.upsert({ where: { idNormaOrigen }, update: datos, create: { idNormaOrigen, ...datos } });
}

export async function importarLeyes(
  prisma: PrismaClient,
  opciones: { destino?: DestinoImportacion; log?: (mensaje: string) => void } = {},
): Promise<ResultadoImportacionLeyes> {
  const log = opciones.log ?? (() => {});
  const destino = opciones.destino ?? "directo";

  const existentes = new Map<number, Record<string, unknown>>();
  let enCola = new Set<string>();
  if (destino === "cola") {
    const select = Object.fromEntries(CAMPOS_INFOLEG.map((c) => [c, true])) as Record<
      (typeof CAMPOS_INFOLEG)[number],
      true
    >;
    for (const l of await prisma.ley.findMany({ select: { idNormaOrigen: true, ...select } })) {
      existentes.set(l.idNormaOrigen, l);
    }
    enCola = await clavesEnCola(prisma, TIPO_CAMBIO_LEY);
  }
  let propuestas = 0;

  log("Descargando base Infoleg de normativa nacional (ZIP)...");
  const res = await fetch(URL_ZIP);
  if (!res.ok) throw new Error(`No se pudo descargar el ZIP de Infoleg: HTTP ${res.status}.`);
  const zipBuffer = Buffer.from(await res.arrayBuffer());

  const zip = new AdmZip(zipBuffer);
  const entrada = zip.getEntries().find((e) => /\.csv$/i.test(e.entryName));
  if (!entrada) throw new Error("El ZIP de Infoleg no contiene ningún archivo .csv.");
  const csvBuffer = entrada.getData();
  log(`  CSV extraído: ${entrada.entryName} (${(csvBuffer.length / 1_000_000).toFixed(1)} MB).`);

  let procesadas = 0;
  let omitidas = 0;

  const parser = Readable.from(csvBuffer).pipe(
    parse({ columns: true, bom: true, relax_quotes: true, skip_empty_lines: true }),
  );

  for await (const fila of parser as AsyncIterable<FilaInfoleg>) {
    if (!TIPOS_INCLUIDOS.has(fila.tipo_norma)) {
      omitidas++;
      continue;
    }

    const idNormaOrigen = parseEntero(fila.id_norma);
    if (idNormaOrigen === null) {
      omitidas++;
      continue;
    }

    const datos = {
      tipoNorma: fila.tipo_norma,
      numeroNorma: vacioANull(fila.numero_norma) ?? "S/N",
      claseNorma: vacioANull(fila.clase_norma),
      organismoOrigen: vacioANull(fila.organismo_origen),
      fechaSancion: parseFecha(fila.fecha_sancion),
      numeroBoletin: parseEntero(fila.numero_boletin),
      fechaBoletin: parseFecha(fila.fecha_boletin),
      paginaBoletin: parseEntero(fila.pagina_boletin),
      tituloResumido: vacioANull(fila.titulo_resumido),
      tituloSumario: vacioANull(fila.titulo_sumario),
      textoResumido: vacioANull(fila.texto_resumido),
      observaciones: vacioANull(fila.observaciones),
      textoOriginalUrl: vacioANull(fila.texto_original),
      textoActualizadoUrl: vacioANull(fila.texto_actualizado),
      modificadaPorCount: parseEntero(fila.modificada_por) ?? 0,
      modificaACount: parseEntero(fila.modifica_a) ?? 0,
    };

    procesadas++;
    if (destino === "directo") {
      await guardarLeyInfoleg(prisma, { idNormaOrigen, ...datos });
      continue;
    }

    const actual = existentes.get(idNormaOrigen);
    const cambiados = actual
      ? CAMPOS_INFOLEG.filter((c) => !mismoValor((datos as Record<string, unknown>)[c], actual[c]))
      : [];
    if (actual && cambiados.length === 0) continue;
    if (!actual && enCola.has(String(idNormaOrigen))) continue;

    const nombre = `${datos.tipoNorma} ${datos.numeroNorma}`;
    await despachar(
      prisma,
      destino,
      {
        tipo: TIPO_CAMBIO_LEY,
        clave: String(idNormaOrigen),
        fuente: "infoleg_leyes",
        resumen: actual
          ? `Actualización de ${nombre}: ${cambiados.join(", ")}`
          : `Nueva norma: ${nombre} — ${datos.tituloSumario ?? ""} ${datos.tituloResumido ?? ""}`.trim(),
        datos: { idNormaOrigen, ...datos },
        antes: actual ? Object.fromEntries(cambiados.map((c) => [c, actual[c]])) : undefined,
      },
      guardarLeyInfoleg,
    );
    propuestas++;
  }

  if (destino === "cola") log(`  ${propuestas} norma(s) nuevas o modificadas enviadas a la cola de aprobación.`);
  const resultado: ResultadoImportacionLeyes = { procesadas, omitidas };
  log(`Listo. Leyes procesadas: ${resultado.procesadas}. Filas de otro tipo de norma omitidas: ${resultado.omitidas}.`);
  return resultado;
}

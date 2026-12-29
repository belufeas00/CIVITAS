import { Camara, PrismaClient } from "@prisma/client";
import * as XLSX from "xlsx";
import AdmZip = require("adm-zip");
import { createExtractorFromData } from "node-unrar-js";
import { limpiar } from "./texto.util";

type Formato = "xlsx" | "zip" | "rar";

interface Fuente {
  anio: number;
  url: string;
  formato: Formato;
}

const USER_AGENT = "Mozilla/5.0 (compatible; CivitasBot/1.0; +https://github.com/)";

const FUENTES: Fuente[] = [
  {
    anio: 2017,
    url: "https://www.electoral.gob.ar/nuevo/paginas/datos/2017%20-%20Candidaturas%20GENERALES.xlsx",
    formato: "xlsx",
  },
  { anio: 2019, url: "https://www.electoral.gob.ar/nuevo/paginas/datos/candidaturas2019.rar", formato: "rar" },
  { anio: 2021, url: "https://www.electoral.gob.ar/nuevo/paginas/datos/candidaturas2021.rar", formato: "rar" },
  {
    anio: 2023,
    url: "https://www.electoral.gob.ar/nuevo/paginas/datos/Precandidaturas%202023.zip",
    formato: "zip",
  },
  {
    anio: 2025,
    url: "https://www.electoral.gob.ar/nuevo/paginas/datos/2025%20Candidaturas%20Listas%20Presentadas%20a%20la%20Justicia%20y%20Aprobadas%20al%2014-10-2025%2013hs.xlsx",
    formato: "xlsx",
  },
];

const CARGO_A_CAMARA: Record<string, Camara> = {
  "DIPUTADOS NACIONALES": "DIPUTADOS",
  "SENADORES NACIONALES": "SENADO",
};

const EPOCH_EXCEL = new Date(1899, 11, 30).getTime();

function parseFechaNacimiento(valor: unknown): Date | null {
  if (typeof valor === "number" && Number.isFinite(valor)) {
    return new Date(EPOCH_EXCEL + valor * 86400000);
  }
  if (typeof valor === "string") {
    const match = valor.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (match) {
      const [, dia, mes, anio] = match;
      return new Date(Number(anio), Number(mes) - 1, Number(dia));
    }
  }
  return null;
}

async function extraerXlsxBuffer(buffer: Buffer, formato: Formato): Promise<Buffer> {
  if (formato === "xlsx") return buffer;

  if (formato === "zip") {
    const zip = new AdmZip(buffer);
    const entrada = zip.getEntries().find((e) => /\.xlsx$/i.test(e.entryName));
    if (!entrada) throw new Error("El ZIP no contiene ningún archivo .xlsx.");
    return entrada.getData();
  }

  const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
  const extractor = await createExtractorFromData({ data: arrayBuffer });
  const extraido = extractor.extract();
  const archivo = [...extraido.files].find((f) => /\.xlsx$/i.test(f.fileHeader.name));
  if (!archivo?.extraction) throw new Error("El RAR no contiene ningún archivo .xlsx extraíble.");
  return Buffer.from(archivo.extraction);
}

function leerCampo(fila: Record<string, unknown>, claves: string[]): unknown {
  for (const clave of claves) {
    if (fila[clave] !== undefined && fila[clave] !== null && fila[clave] !== "") return fila[clave];
  }
  return null;
}

export interface ResultadoImportacionCandidaturas {
  procesadas: number;
  vinculadas: number;
  sinPersona: number;
  esPaso: number;
  clavesRepetidas: number;
}

export async function importarCandidaturas(
  prisma: PrismaClient,
  opciones: { log?: (mensaje: string) => void; anios?: number[] } = {},
): Promise<ResultadoImportacionCandidaturas> {
  const log = opciones.log ?? (() => {});
  const fuentes = opciones.anios ? FUENTES.filter((f) => opciones.anios!.includes(f.anio)) : FUENTES;

  let procesadas = 0;
  let vinculadas = 0;
  let sinPersona = 0;
  let esPasoCount = 0;
  let clavesRepetidas = 0;

  for (const fuente of fuentes) {
    log(`Descargando candidaturas ${fuente.anio}...`);
    const res = await fetch(fuente.url, { headers: { "User-Agent": USER_AGENT } });
    if (!res.ok) {
      log(`  No se pudo descargar ${fuente.anio}: HTTP ${res.status}. Se omite ese año.`);
      continue;
    }
    const buffer = Buffer.from(await res.arrayBuffer());

    let xlsxBuffer: Buffer;
    try {
      xlsxBuffer = await extraerXlsxBuffer(buffer, fuente.formato);
    } catch (error) {
      log(`  No se pudo extraer el .xlsx de ${fuente.anio}: ${(error as Error).message}`);
      continue;
    }

    const wb = XLSX.read(xlsxBuffer, { type: "buffer", cellDates: false });
    const filas = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]]);
    log(`  ${fuente.anio}: ${filas.length} filas en el archivo.`);

    const clavesVistasEnEstaCorrida = new Set<string>();

    for (const fila of filas) {
      const cargoTexto = String(leerCampo(fila, ["Cargo", "nombre_cargo"]) ?? "").trim();
      const camara = CARGO_A_CAMARA[cargoTexto] ?? null;

      const tipoEleccion = String(leerCampo(fila, ["Elección", "Elección "]) ?? "").toUpperCase();
      if (tipoEleccion && !tipoEleccion.includes("GENERAL")) {
        esPasoCount++;
        continue;
      }

      const distrito = limpiar(String(leerCampo(fila, ["Distrito", "distrito"]) ?? "")) ?? "";
      const agrupacion = limpiar(String(leerCampo(fila, ["AP", "agrupacion_politica"]) ?? "")) ?? "";
      const subcategoria = limpiar(String(leerCampo(fila, ["Subcategoria Cargo", "subcategoria_cargo"]) ?? "")) ?? "";
      const posicionRaw = leerCampo(fila, ["Posicion", "orden_lista"]);
      const apellido = String(leerCampo(fila, ["Apellido", "apellido"]) ?? "").trim();
      const nombres = String(leerCampo(fila, ["Nombres", "nombres"]) ?? "").trim();
      const dniRaw = leerCampo(fila, ["DNI", "dni"]);
      const genero = limpiar(String(leerCampo(fila, ["Genero", "genero"]) ?? ""));
      const fechaNacimiento = parseFechaNacimiento(leerCampo(fila, ["Fecha Nacimiento", "fecha_nac"]));

      const dniParseado = typeof dniRaw === "number" ? dniRaw : Number(dniRaw);
      const dni = Number.isFinite(dniParseado) && dniParseado > 0 ? dniParseado : null;
      const posicionParseada = typeof posicionRaw === "number" ? posicionRaw : Number(posicionRaw);
      const posicion = Number.isFinite(posicionParseada) && posicionParseada > 0 ? posicionParseada : null;

      if (!apellido && !nombres) {
        sinPersona++;
        continue;
      }

      const nombreCompleto = apellido && nombres ? `${apellido}, ${nombres}` : apellido || nombres;

      const legislador = dni ? await prisma.legislador.findUnique({ where: { dni } }) : null;

      const clave = `${fuente.anio}|${cargoTexto}|${distrito}|${agrupacion}|${subcategoria}|${posicion}`;
      if (clavesVistasEnEstaCorrida.has(clave)) {
        clavesRepetidas++;
        log(
          `  Clave repetida DENTRO del mismo archivo (esto no debería pasar casi nunca): año=${fuente.anio} cargo=${cargoTexto} distrito=${distrito} agrupación=${agrupacion} subcategoría=${subcategoria} posición=${posicion} — se guarda "${nombreCompleto}" pisando a la fila anterior con esta misma clave.`,
        );
      }
      clavesVistasEnEstaCorrida.add(clave);

      await prisma.candidatura.upsert({
        where: {
          anio_cargo_distrito_agrupacion_subcategoria_posicion: {
            anio: fuente.anio,
            cargo: cargoTexto,
            distrito,
            agrupacion,
            subcategoria,
            posicion,
          },
        },
        update: {
          camara,
          nombreCompleto,
          dni,
          genero,
          fechaNacimiento,
          legisladorId: legislador?.id ?? null,
        },
        create: {
          anio: fuente.anio,
          cargo: cargoTexto,
          camara,
          distrito,
          agrupacion,
          subcategoria,
          posicion,
          nombreCompleto,
          dni,
          genero,
          fechaNacimiento,
          legisladorId: legislador?.id ?? null,
        },
      });

      procesadas++;
      if (legislador) vinculadas++;
    }
  }

  const resultado: ResultadoImportacionCandidaturas = {
    procesadas,
    vinculadas,
    sinPersona,
    esPaso: esPasoCount,
    clavesRepetidas,
  };
  log(
    `Listo. Candidaturas procesadas: ${resultado.procesadas}. Vinculadas a un legislador: ${resultado.vinculadas}. ` +
      `Filas PASO descartadas: ${resultado.esPaso}. Filas sin ninguna persona identificable: ${resultado.sinPersona}. ` +
      `Claves repetidas (reemplazos): ${resultado.clavesRepetidas}.`,
  );
  return resultado;
}

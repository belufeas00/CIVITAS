import { PrismaClient } from "@prisma/client";
import * as XLSX from "xlsx";
import AdmZip = require("adm-zip");

const USER_AGENT = "Mozilla/5.0 (compatible; CivitasBot/1.0; +https://github.com/)";
const FUENTE_URL = "https://www.electoral.gob.ar/nuevo/paginas/datos/Candidaturas.zip";

interface FilaOrigen {
  Año: number;
  "Elección Tipo": string;
  "Agrupación Política": string;
  "Candidato nombre": string;
  "Candidato apellido": string;
  DNI: number;
  Género?: string;
  Cargo: "Presidente" | "Vicepresidente";
}

export interface ResultadoImportacionCandidaturasPresidenciales {
  filasEnArchivo: number;
  creadas: number;
  actualizadas: number;
  sinDatosMinimos: number;
  sinDni: number;
  vinculadasALegislador: number;
}

export async function importarCandidaturasPresidenciales(
  prisma: PrismaClient,
  opciones: { log?: (mensaje: string) => void } = {},
): Promise<ResultadoImportacionCandidaturasPresidenciales> {
  const log = opciones.log ?? (() => {});
  const resultado: ResultadoImportacionCandidaturasPresidenciales = {
    filasEnArchivo: 0,
    creadas: 0,
    actualizadas: 0,
    sinDatosMinimos: 0,
    sinDni: 0,
    vinculadasALegislador: 0,
  };

  log("Descargando candidaturas presidenciales 1983-2023...");
  const res = await fetch(FUENTE_URL, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`No se pudo descargar el archivo: HTTP ${res.status}.`);
  const zipBuffer = Buffer.from(await res.arrayBuffer());

  const zip = new AdmZip(zipBuffer);
  const entrada = zip.getEntries().find((e) => /\.xlsx$/i.test(e.entryName));
  if (!entrada) throw new Error("El ZIP no contiene ningún archivo .xlsx.");

  const wb = XLSX.read(entrada.getData(), { type: "buffer", cellDates: false });
  const filas = XLSX.utils.sheet_to_json<FilaOrigen>(wb.Sheets[wb.SheetNames[0]]);
  resultado.filasEnArchivo = filas.length;
  log(`  ${filas.length} filas en el archivo.`);

  for (const fila of filas) {
    const anio = Number(fila["Año"]);
    const dniParseado = Number(fila["DNI"]);
    const dni = Number.isFinite(dniParseado) && dniParseado > 0 ? dniParseado : null;
    const agrupacion = String(fila["Agrupación Política"] ?? "")
      .trim()
      .toUpperCase();
    const apellido = String(fila["Candidato apellido"] ?? "")
      .trim()
      .toUpperCase();
    const nombre = String(fila["Candidato nombre"] ?? "")
      .trim()
      .toUpperCase();
    const subcategoria = String(fila["Cargo"] ?? "")
      .trim()
      .toUpperCase();
    const genero = fila["Género"] ? String(fila["Género"]).trim() : null;

    if (!anio || !agrupacion || !apellido || !nombre || !subcategoria) {
      resultado.sinDatosMinimos++;
      continue;
    }
    if (!dni) resultado.sinDni++;

    const legislador = dni ? await prisma.legislador.findUnique({ where: { dni } }) : null;
    if (legislador) resultado.vinculadasALegislador++;

    const claveExistente = await prisma.candidatura.findUnique({
      where: {
        anio_cargo_distrito_agrupacion_subcategoria_posicion: {
          anio,
          cargo: "PRESIDENTE Y VICEPRESIDENTE",
          distrito: "DISTRITO ÚNICO",
          agrupacion,
          subcategoria,
          posicion: 1,
        },
      },
    });

    await prisma.candidatura.upsert({
      where: {
        anio_cargo_distrito_agrupacion_subcategoria_posicion: {
          anio,
          cargo: "PRESIDENTE Y VICEPRESIDENTE",
          distrito: "DISTRITO ÚNICO",
          agrupacion,
          subcategoria,
          posicion: 1,
        },
      },
      update: {
        nombreCompleto: `${apellido}, ${nombre}`,
        dni,
        genero,
        legisladorId: legislador?.id,
      },
      create: {
        anio,
        cargo: "PRESIDENTE Y VICEPRESIDENTE",
        camara: null,
        distrito: "DISTRITO ÚNICO",
        agrupacion,
        subcategoria,
        posicion: 1,
        nombreCompleto: `${apellido}, ${nombre}`,
        dni,
        genero,
        fechaNacimiento: null,
        legisladorId: legislador?.id,
      },
    });
    if (claveExistente) resultado.actualizadas++;
    else resultado.creadas++;
  }

  return resultado;
}

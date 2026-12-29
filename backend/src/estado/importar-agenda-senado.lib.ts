import { diaArgentino } from "../common/hora-argentina";
import { sinTildes } from "@civitas/shared";
import { PrismaClient } from "@prisma/client";
import * as cheerio from "cheerio";
import { ActividadArchivo, importarEstado } from "./importar-estado.lib";

export const FUENTE_AGENDA_SENADO = "senado_agenda";
export const PREFIJO_CLAVE = "senado-agenda-";
const BASE = "https://www.senado.gob.ar/parlamentario/Agenda/AgendaWeb/";
const USER_AGENT = "Mozilla/5.0 (compatible; CivitasBot/1.0)";
const SEMANAS = 4;
const PAUSA_ENTRE_PEDIDOS_MS = 300;
const ESPERA_REINTENTO_MS = 3000;
const TIEMPO_MAXIMO_MS = 30_000;
const LARGO_DESCRIPCION = 500;
const DIA_MS = 86_400_000;

const MESES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

export interface ComisionConocida {
  clave: string;
  nombre: string;
}

export interface SemanaAgenda {
  dias: string[];
  actividades: ActividadArchivo[];
}

const texto = (html: string) =>
  cheerio
    .load(html.replace(/<(br|li|p|div)\b/gi, " <$1"), null, false)
    .text()
    .replace(/\s+/g, " ")
    .trim();
const aIso = (d: Date) => d.toISOString().slice(0, 10);

function fechaCercana(dia: number, mes: number, pedido: string): string {
  const ref = new Date(`${pedido}T00:00:00Z`);
  const opciones = [-1, 0, 1].map((n) => Date.UTC(ref.getUTCFullYear() + n, mes, dia));
  return aIso(new Date(opciones.sort((a, b) => Math.abs(a - ref.getTime()) - Math.abs(b - ref.getTime()))[0]));
}

const VACIAS = new Set("DE DEL LA LAS LOS EL Y E EN A COMISION PERMANENTE BICAMERAL PARLAMENTARIA MIXTA".split(" "));
const palabras = (s: string) =>
  sinTildes(s.replace(/\(.*/, ""))
    .split(/[^A-Z0-9]+/)
    .filter((p) => p && !VACIAS.has(p));

function organismoDe(titulo: string, comisiones: ComisionConocida[]): string {
  const normal = sinTildes(titulo);
  if (/COMISIONES|PLENARI/.test(normal)) return "senado";
  const frase = ` ${palabras(titulo).join(" ")} `;
  const [mejor] = comisiones
    .map((c) => ({ clave: c.clave, nucleo: palabras(c.nombre).join(" ") }))
    .filter((c) => c.nucleo && frase.includes(` ${c.nucleo} `))
    .sort((a, b) => b.nucleo.length - a.nucleo.length);
  return mejor?.clave ?? (normal.includes("BICAMERAL") ? "congreso" : "senado");
}

function tipoDe(titulo: string): ActividadArchivo["tipo"] | null {
  const t = sinTildes(titulo);
  if (/^SESION/.test(t) && !t.includes("FOTOS")) return "SESION_LEGISLATIVA";
  if (/^COMISION/.test(t)) return "REUNION_COMISION";
  if (/^(REUNION|AUDIENCIA PUBLICA|PLENARI|CONTINUACION)/.test(t) && /COMISION|PLENARI|BICAMERAL/.test(t)) {
    return "REUNION_COMISION";
  }
  return null;
}

export function parsearSemana(html: string, pedido: string, comisiones: ComisionConocida[]): SemanaAgenda {
  const limpio = html.replace(/<!--[\s\S]*?-->/g, "");
  const dias: string[] = [];
  const actividades: ActividadArchivo[] = [];

  for (const bloque of limpio.split(/(?=<div class="(?:mods |" id="))/)) {
    const apertura = bloque.match(/^<div class="mods [^"]*"\s+id="([^"]+)"/);
    if (!apertura) continue;
    const encabezado = sinTildes(texto(bloque)).match(
      /^(?:LUNES|MARTES|MIERCOLES|JUEVES|VIERNES|SABADO|DOMINGO) (\d{1,2}) DE ([A-Z]+)/,
    );
    if (encabezado && MESES.includes(encabezado[2])) {
      dias.push(fechaCercana(Number(encabezado[1]), MESES.indexOf(encabezado[2]), pedido));
      continue;
    }
    const fecha = dias.at(-1);
    const titulo = bloque.match(/textReg16_blueTit2">([\s\S]*?)<\/span>/);
    if (!fecha || !titulo || !/^\d+$/.test(apertura[1])) continue;

    const conHora = texto(titulo[1]).match(/^(\d{1,2})[:.](\d{2})(?: (?:a|y) [\d:.]+)?\s*h?\s*-\s*(.*)$/);
    const crudo = conHora ? conHora[3] : texto(titulo[1]);
    const estado = crudo.match(/^(suspendida|cancelada|postergada)\s*[-:]\s*/i);
    const nombre = estado ? crudo.slice(estado[0].length) : crudo;
    const tipo = tipoDe(nombre);
    if (!tipo) continue;

    const cuerpo = bloque.match(/<div class="cnt"[^>]*>\s*<p\s+class="textReg11_grey">([\s\S]*?)<\/p>/);
    let descripcion = cuerpo ? texto(cuerpo[1]).replace(/\s*Ver (el )?temario( completo)?\s*\.?/g, "") : "";
    if (/^Temario:?$/.test(descripcion)) descripcion = "";
    if (descripcion.length > LARGO_DESCRIPCION) {
      descripcion = `${descripcion.slice(0, LARGO_DESCRIPCION - 3).replace(/\s+\S*$/, "")}…`;
    }
    const lugar = bloque.match(/Lugar:<\/strong>([\s\S]*?)<\/span>/);
    const [anio, mes, dia] = fecha.split("-").map(Number);
    actividades.push({
      clave: `${PREFIJO_CLAVE}${apertura[1]}`,
      fecha,
      hora: conHora ? `${conHora[1].padStart(2, "0")}:${conHora[2]}` : undefined,
      tipo,
      titulo: estado ? `${estado[1][0].toUpperCase()}${estado[1].slice(1).toLowerCase()}: ${nombre}` : nombre,
      descripcion: descripcion || undefined,
      lugar: (lugar && texto(lugar[1]).replace(/^[ .]+|[ .]+$/g, "")) || undefined,
      organismo: tipo === "SESION_LEGISLATIVA" ? "senado" : organismoDe(nombre, comisiones),
      nivelFuente: "A",
      fuenteDescripcion: "Agenda oficial del Senado de la Nación",
      fuenteUrl: `${BASE}${dia},${mes},${anio}`,
    });
  }

  if (dias.length !== 7) {
    throw new Error(`La agenda del Senado cambió de formato: se esperaban 7 días y se leyeron ${dias.length}.`);
  }
  return { dias, actividades };
}

async function descargarSemana(dia: string, intentos = 3): Promise<string> {
  const [anio, mes, d] = dia.split("-").map(Number);
  const url = `${BASE}${d},${mes},${anio}`;
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
  });
  if (res.status >= 500 && intentos > 1) {
    await new Promise((r) => setTimeout(r, ESPERA_REINTENTO_MS));
    return descargarSemana(dia, intentos - 1);
  }
  if (!res.ok) throw new Error(`No se pudo descargar ${url}: HTTP ${res.status}`);
  return res.text();
}

export async function importarAgendaSenado(
  prisma: PrismaClient,
  opciones: { ahora?: Date; descargar?: (dia: string) => Promise<string>; log?: (mensaje: string) => void } = {},
): Promise<{ actividades: number; retiradas: number }> {
  const { ahora = new Date(), descargar = descargarSemana, log = () => {} } = opciones;
  const hoy = diaArgentino(ahora);
  const comisiones = await prisma.organismo.findMany({
    where: { tipo: "COMISION" },
    select: { clave: true, nombre: true },
  });

  const semanas: SemanaAgenda[] = [];
  for (let i = 0; i < SEMANAS; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, PAUSA_ENTRE_PEDIDOS_MS));
    const dia = aIso(new Date(Date.parse(`${hoy}T00:00:00Z`) + i * 7 * DIA_MS));
    semanas.push(parsearSemana(await descargar(dia), dia, comisiones));
  }
  const actividades = [...new Map(semanas.flatMap((s) => s.actividades).map((a) => [a.clave, a])).values()];
  await importarEstado(prisma, { actividades });

  const ultimoDia = semanas
    .flatMap((s) => s.dias)
    .sort()
    .at(-1)!;
  const { count: retiradas } = await prisma.actividadPolitica.deleteMany({
    where: {
      clave: { startsWith: PREFIJO_CLAVE, notIn: actividades.map((a) => a.clave) },
      fecha: { gt: ahora, lte: new Date(`${ultimoDia}T23:59:59-03:00`) },
    },
  });

  const estado = {
    ultimaEjecucionEn: new Date(),
    fechaDatoMasReciente: actividades.length
      ? new Date(
          `${actividades
            .map((a) => a.fecha)
            .sort()
            .at(-1)}T00:00:00Z`,
        )
      : null,
    confiable: false,
    detalle: "senado.gob.ar no publica cuándo actualizó su agenda. Se leen la semana actual y las tres siguientes.",
  };
  await prisma.fuenteEstado.upsert({
    where: { fuente: FUENTE_AGENDA_SENADO },
    update: estado,
    create: { fuente: FUENTE_AGENDA_SENADO, ...estado },
  });
  log(`Agenda del Senado: ${actividades.length} actividades leídas, ${retiradas} retiradas.`);
  return { actividades: actividades.length, retiradas };
}

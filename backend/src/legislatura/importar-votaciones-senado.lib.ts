import { PrismaClient, VotoValor } from "@prisma/client";
import * as cheerio from "cheerio";
import { limpiar, normalizarNombre, upsertLegisladorVigente } from "./texto.util";
import { clavesEnCola, DestinoImportacion, despachar } from "../cambios/cola-cambios.lib";

const BASE = "https://www.senado.gob.ar";
const USER_AGENT = "Mozilla/5.0 (compatible; CivitasBot/1.0; +https://github.com/)";
const PAUSA_ENTRE_PEDIDOS_MS = 200;
const ANIO_MAS_ANTIGUO_DISPONIBLE = 2005;

const MAPA_VOTO: Record<string, VotoValor> = {
  AFIRMATIVO: "AFIRMATIVO",
  NEGATIVO: "NEGATIVO",
  ABSTENCION: "ABSTENCION",
  ABSTENCIÓN: "ABSTENCION",
  AUSENTE: "AUSENTE",
};

function esperar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function obtenerHtml(url: string, init?: RequestInit): Promise<string> {
  const res = await fetch(url, { ...init, headers: { "User-Agent": USER_AGENT, ...init?.headers } });
  if (!res.ok) throw new Error(`No se pudo descargar ${url}: HTTP ${res.status}`);
  return res.text();
}

async function listarActaIdsDelAnio(anio: number): Promise<string[]> {
  const html = await obtenerHtml(`${BASE}/votaciones/actas`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `busqueda_actas%5Banio%5D=${anio}`,
  });
  const $ = cheerio.load(html);
  const ids = new Set<string>();
  $('a[href*="/votaciones/detalleActa/"]').each((_, el) => {
    const match = ($(el).attr("href") || "").match(/\/votaciones\/detalleActa\/(\d+)/);
    if (match) ids.add(match[1]);
  });
  return [...ids];
}

export interface ActaSenadoParseada {
  titulo: string;
  fecha: Date;
  hora: string | null;
  tipoMayoria: string | null;
  resultado: string;
  votosAfirmativos: number;
  votosNegativos: number;
  abstenciones: number;
  ausentes: number;
  filas: { personaId: string | null; nombre: string; bloque: string | null; provincia: string | null; voto: string }[];
}

export function parsearDetalleActa(html: string): ActaSenadoParseada | null {
  const $ = cheerio.load(html);

  const asuntoP = $('p[style*="font-size: 18px"]').first();
  let asunto = "";
  for (const nodo of asuntoP.contents().toArray()) {
    if (nodo.type === "tag" && nodo.name === "a") break;
    if (nodo.type === "text") asunto += $(nodo).text();
  }
  asunto = asunto
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[,(]\s*$/, "")
    .trim();

  const fechaHoraTexto = $("span")
    .filter((_, el) => /\d{2}\/\d{2}\/\d{4}/.test($(el).text()))
    .first()
    .text();
  const fechaMatch = fechaHoraTexto.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  const horaMatch = fechaHoraTexto.match(/(\d{2}:\d{2})/);
  if (!fechaMatch) return null;
  const [, dia, mes, anioTexto] = fechaMatch;
  const fecha = new Date(Number(anioTexto), Number(mes) - 1, Number(dia));

  const spans15 = $('span[style*="font-size: 15px"]').toArray();
  const idxFecha = spans15.findIndex((el) => /\d{2}\/\d{2}\/\d{4}/.test($(el).text()));
  const tipoMayoria =
    idxFecha >= 0 && spans15[idxFecha + 1]
      ? $(spans15[idxFecha + 1])
          .text()
          .trim()
      : "";

  const resultado = $('p[style*="font-size: 2.7em"]').first().text().trim();
  const generalParticular = $('p[sytle="font-family: Roboto !important;"]').first().text().trim();

  if (!resultado) return null;

  const vistos = new Set<string>();
  const filas: ActaSenadoParseada["filas"] = [];
  $("#tabla tbody tr").each((_, tr) => {
    const tds = $(tr).find("td");
    if (tds.length < 5) return;
    const nombre = $(tds[1]).text().trim();
    if (vistos.has(nombre)) return;
    vistos.add(nombre);
    const href = $(tds[0]).find("a").first().attr("href") || "";
    const personaId = (href.match(/\/senadores\/senador\/(\d+)/) || [])[1] || null;
    filas.push({
      personaId,
      nombre,
      bloque: limpiar($(tds[2]).text()),
      provincia: limpiar($(tds[3]).text()),
      voto: $(tds[4]).find("div").first().text().trim(),
    });
  });

  const contar = (voto: VotoValor) => filas.filter((f) => MAPA_VOTO[f.voto.toUpperCase()] === voto).length;
  const votosAfirmativos = contar("AFIRMATIVO");
  const votosNegativos = contar("NEGATIVO");
  const abstenciones = contar("ABSTENCION");
  const ausentes = contar("AUSENTE");

  return {
    titulo:
      asunto.length > 0
        ? generalParticular && generalParticular !== "OTRA"
          ? `${asunto} (${generalParticular})`
          : asunto
        : "Votación sin asunto especificado",
    fecha,
    hora: horaMatch ? horaMatch[1] : null,
    tipoMayoria: tipoMayoria || null,
    resultado,
    votosAfirmativos: votosAfirmativos || 0,
    votosNegativos: votosNegativos || 0,
    abstenciones: abstenciones || 0,
    ausentes: ausentes || 0,
    filas,
  };
}

export const TIPO_CAMBIO_VOTACION_SENADO = "senado.votacion";

export interface DatosActaSenado {
  actaId: string;
  anio: number;
  acta: ActaSenadoParseada;
}

export async function guardarActaSenado(
  prisma: PrismaClient,
  { actaId, anio, acta }: DatosActaSenado,
  log: (mensaje: string) => void = () => {},
): Promise<{ votos: number; omitidos: number; legisladores: string[] }> {
  let votos = 0;
  let omitidos = 0;
  const legisladores: string[] = [];

  const votacion = await prisma.votacion.create({
    data: {
      camara: "SENADO",
      actaIdOrigen: actaId,
      nroPeriodo: anio,
      fecha: acta.fecha,
      hora: acta.hora,
      titulo: acta.titulo,
      resultado: acta.resultado,
      tipoMayoria: acta.tipoMayoria,
      votosAfirmativos: acta.votosAfirmativos,
      votosNegativos: acta.votosNegativos,
      abstenciones: acta.abstenciones,
      ausentes: acta.ausentes,
    },
  });

  for (const fila of acta.filas) {
    const nombreOriginal = fila.nombre.trim();
    if (!nombreOriginal) {
      omitidos++;
      continue;
    }
    const voto = MAPA_VOTO[fila.voto.toUpperCase()];
    if (!voto) {
      log(`  Valor de voto desconocido "${fila.voto}" en acta ${actaId}, se omite esa fila.`);
      omitidos++;
      continue;
    }

    const nombreNormalizado = normalizarNombre(nombreOriginal);
    const legisladorId = await upsertLegisladorVigente(prisma, {
      camara: "SENADO",
      nombreCompleto: nombreOriginal,
      nombreNormalizado,
      bloque: fila.bloque,
      distrito: fila.provincia,
      personaId: fila.personaId,
      fechaVoto: acta.fecha,
    });
    legisladores.push(nombreNormalizado);

    await prisma.votoLegislador.upsert({
      where: { votacionId_legisladorId: { votacionId: votacion.id, legisladorId } },
      update: { voto, bloqueAlVotar: fila.bloque },
      create: { votacionId: votacion.id, legisladorId, voto, bloqueAlVotar: fila.bloque },
    });
    votos++;
  }
  return { votos, omitidos, legisladores };
}

export async function importarActaSenado(prisma: PrismaClient, actaId: string) {
  const acta = parsearDetalleActa(await obtenerHtml(`${BASE}/votaciones/detalleActa/${actaId}`));
  if (!acta) throw new Error(`No se pudo interpretar el acta ${actaId}`);
  return guardarActaSenado(prisma, { actaId, anio: acta.fecha.getFullYear(), acta });
}

export interface ResultadoImportacionSenado {
  votaciones: number;
  legisladores: number;
  votos: number;
  omitidos: number;
}

export async function importarVotacionesSenado(
  prisma: PrismaClient,
  opciones: {
    incluirHistorico?: boolean;
    anioDesde?: number;
    destino?: DestinoImportacion;
    log?: (mensaje: string) => void;
  } = {},
): Promise<ResultadoImportacionSenado> {
  const log = opciones.log ?? (() => {});
  const destino = opciones.destino ?? "directo";
  const anioActual = new Date().getFullYear();
  const anioDesde = opciones.incluirHistorico ? (opciones.anioDesde ?? ANIO_MAS_ANTIGUO_DISPONIBLE) : anioActual;

  const anios: number[] = [];
  for (let a = anioActual; a >= anioDesde; a--) anios.push(a);

  log(
    `Importando actas del Senado para ${anios.length === 1 ? `el año ${anios[0]}` : `los años ${anios[anios.length - 1]}-${anios[0]}`}...`,
  );

  const yaImportadas = new Set(
    (await prisma.votacion.findMany({ where: { camara: "SENADO" }, select: { actaIdOrigen: true } })).map(
      (v) => v.actaIdOrigen,
    ),
  );
  if (destino === "cola") for (const c of await clavesEnCola(prisma, TIPO_CAMBIO_VOTACION_SENADO)) yaImportadas.add(c);

  let totalVotaciones = 0;
  let totalVotos = 0;
  let omitidos = 0;
  const nombresNormalizadosTocados = new Set<string>();

  for (const anio of anios) {
    const ids = await listarActaIdsDelAnio(anio);
    const nuevas = ids.filter((id) => !yaImportadas.has(id));
    log(`  ${anio}: ${ids.length} acta(s) publicadas, ${nuevas.length} nueva(s) para importar.`);

    for (const actaId of nuevas) {
      await esperar(PAUSA_ENTRE_PEDIDOS_MS);
      let html: string;
      try {
        html = await obtenerHtml(`${BASE}/votaciones/detalleActa/${actaId}`);
      } catch (error) {
        log(`  No se pudo descargar el acta ${actaId}: ${(error as Error).message}`);
        omitidos++;
        continue;
      }

      const acta = parsearDetalleActa(html);
      if (!acta) {
        log(`  No se pudo interpretar el acta ${actaId}, se omite.`);
        omitidos++;
        continue;
      }

      await despachar(
        prisma,
        destino,
        {
          tipo: TIPO_CAMBIO_VOTACION_SENADO,
          clave: actaId,
          fuente: "senado_votaciones",
          resumen: `Nueva votación del Senado (${acta.fecha.toLocaleDateString("es-AR", { timeZone: "UTC" })}): ${acta.titulo} — ${acta.resultado}`,
          datos: { actaId, anio, acta },
        },
        async (p, datos) => {
          const r = await guardarActaSenado(p, datos, log);
          totalVotos += r.votos;
          omitidos += r.omitidos;
          r.legisladores.forEach((n) => nombresNormalizadosTocados.add(n));
        },
      );
      totalVotaciones++;
    }
  }

  const resultado: ResultadoImportacionSenado = {
    votaciones: totalVotaciones,
    legisladores: nombresNormalizadosTocados.size,
    votos: totalVotos,
    omitidos,
  };
  log(
    `Listo. Votaciones nuevas: ${resultado.votaciones}. Legisladores tocados: ${resultado.legisladores}. ` +
      `Votos individuales: ${resultado.votos}. Filas omitidas: ${resultado.omitidos}.`,
  );
  return resultado;
}

import { PrismaClient, VotoValor } from "@prisma/client";
import { limpiar, normalizarNombre, upsertLegisladorVigente } from "./texto.util";
import { clavesEnCola, DestinoImportacion, despachar } from "../cambios/cola-cambios.lib";

const CKAN_BASE = "https://datos.hcdn.gob.ar/api/3/action";

interface RecursoCkan {
  name: string;
  format: string;
  url: string;
}

export interface FilaCabecera {
  acta_id: string;
  nroperiodo: string;
  fecha: string;
  hora: string;
  titulo: string;
  resultado: string;
  tipo_mayoria: string;
  votos_afirmativos: string;
  votos_negativos: string;
  abstenciones: string;
  ausentes: string;
}

export interface FilaDetalle {
  acta_id: string;
  diputado_nombre: string;
  persona_id: string;
  bloque: string;
  distrito_nombre: string;
  voto: string;
}

const MAPA_VOTO: Record<string, VotoValor> = {
  AFIRMATIVO: "AFIRMATIVO",
  NEGATIVO: "NEGATIVO",
  ABSTENCION: "ABSTENCION",
  ABSTENCIÓN: "ABSTENCION",
  AUSENTE: "AUSENTE",
};

async function buscarRecursos(): Promise<RecursoCkan[]> {
  const res = await fetch(`${CKAN_BASE}/package_search?q=votaciones_nominales&rows=5`);
  if (!res.ok) throw new Error(`No se pudo consultar el catálogo de datos.hcdn.gob.ar: HTTP ${res.status}`);
  const json = await res.json();
  const paquete = json.result.results.find((p: { name: string }) => p.name === "votaciones_nominales");
  if (!paquete) throw new Error("No se encontró el dataset 'votaciones_nominales' en datos.hcdn.gob.ar.");
  return paquete.resources;
}

async function descargarJson<T>(url: string): Promise<T[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo descargar ${url}: HTTP ${res.status}`);
  const texto = (await res.text()).replace(/^﻿/, "");
  const objeto = JSON.parse(texto) as Record<string, T>;
  return Object.values(objeto);
}

export interface ResultadoImportacion {
  votaciones: number;
  legisladores: number;
  votos: number;
  omitidos: number;
}

export const TIPO_CAMBIO_VOTACION_HCDN = "hcdn.votacion";

export interface DatosActaHcdn {
  cabecera: FilaCabecera;
  filas: FilaDetalle[];
}

export async function guardarActaHcdn(
  prisma: PrismaClient,
  { cabecera, filas }: DatosActaHcdn,
  log: (mensaje: string) => void = () => {},
): Promise<{ votos: number; omitidos: number; legisladores: string[] }> {
  const datosVotacion = {
    nroPeriodo: Number(cabecera.nroperiodo),
    fecha: new Date(cabecera.fecha),
    hora: limpiar(cabecera.hora),
    titulo: cabecera.titulo,
    resultado: cabecera.resultado,
    tipoMayoria: limpiar(cabecera.tipo_mayoria),
    votosAfirmativos: Number(cabecera.votos_afirmativos),
    votosNegativos: Number(cabecera.votos_negativos),
    abstenciones: Number(cabecera.abstenciones),
    ausentes: Number(cabecera.ausentes),
  };
  const votacion = await prisma.votacion.upsert({
    where: { camara_actaIdOrigen: { camara: "DIPUTADOS", actaIdOrigen: cabecera.acta_id } },
    update: datosVotacion,
    create: { camara: "DIPUTADOS", actaIdOrigen: cabecera.acta_id, ...datosVotacion },
  });

  let votos = 0;
  let omitidos = 0;
  const legisladores: string[] = [];
  for (const fila of filas) {
    const nombreOriginal = (fila.diputado_nombre ?? "").trim();
    if (!nombreOriginal) {
      omitidos++;
      continue;
    }
    const nombreNormalizado = normalizarNombre(nombreOriginal);
    const legisladorId = await upsertLegisladorVigente(prisma, {
      camara: "DIPUTADOS",
      nombreCompleto: nombreOriginal,
      nombreNormalizado,
      bloque: limpiar(fila.bloque),
      distrito: limpiar(fila.distrito_nombre),
      personaId: limpiar(fila.persona_id),
      fechaVoto: votacion.fecha,
    });
    legisladores.push(nombreNormalizado);

    const voto = MAPA_VOTO[(fila.voto ?? "").trim().toUpperCase()];
    if (!voto) {
      log(`  Valor de voto desconocido "${fila.voto}" en acta ${fila.acta_id}, se omite esa fila.`);
      omitidos++;
      continue;
    }
    await prisma.votoLegislador.upsert({
      where: { votacionId_legisladorId: { votacionId: votacion.id, legisladorId } },
      update: { voto, bloqueAlVotar: limpiar(fila.bloque) },
      create: { votacionId: votacion.id, legisladorId, voto, bloqueAlVotar: limpiar(fila.bloque) },
    });
    votos++;
  }
  return { votos, omitidos, legisladores };
}

export async function importarVotacionesHcdn(
  prisma: PrismaClient,
  opciones: { incluirHistorico?: boolean; destino?: DestinoImportacion; log?: (mensaje: string) => void } = {},
): Promise<ResultadoImportacion> {
  const incluirHistorico = opciones.incluirHistorico ?? false;
  const destino = opciones.destino ?? "directo";
  const log = opciones.log ?? (() => {});
  const esConsolidado = (nombre: string) => /per[ií]odos/i.test(nombre);

  log("Consultando catálogo de datos.hcdn.gob.ar...");
  const recursos = await buscarRecursos();

  const cabeceras = recursos.filter(
    (r) => r.format === "JSON" && /cabecera/i.test(r.name) && (incluirHistorico || !esConsolidado(r.name)),
  );
  const detalles = recursos.filter(
    (r) => r.format === "JSON" && /detalle/i.test(r.name) && (incluirHistorico || !esConsolidado(r.name)),
  );

  if (cabeceras.length === 0 || detalles.length === 0) {
    throw new Error("No se encontraron los recursos de cabecera/detalle esperados en el dataset.");
  }

  log(
    `Se van a importar ${cabeceras.length} archivo(s) de cabecera y ${detalles.length} de detalle` +
      (incluirHistorico ? " (incluye histórico completo)." : " (solo período más reciente)."),
  );

  const cabeceraPorActa = new Map<string, FilaCabecera>();
  for (const recurso of cabeceras) {
    log(`Descargando cabecera: ${recurso.name}`);
    for (const fila of await descargarJson<FilaCabecera>(recurso.url)) cabeceraPorActa.set(String(fila.acta_id), fila);
  }

  const filasPorActa = new Map<string, FilaDetalle[]>();
  let omitidos = 0;
  for (const recurso of detalles) {
    log(`Descargando detalle: ${recurso.name}`);
    const filas = await descargarJson<FilaDetalle>(recurso.url);
    log(`  ${filas.length} filas de voto individual`);
    for (const fila of filas) {
      const actaId = String(fila.acta_id);
      if (!cabeceraPorActa.has(actaId)) {
        omitidos++;
        continue;
      }
      if (!filasPorActa.has(actaId)) filasPorActa.set(actaId, []);
      filasPorActa.get(actaId)!.push(fila);
    }
  }

  let actasAProcesar = [...cabeceraPorActa.keys()];
  if (destino === "cola") {
    const existentes = new Set(
      (await prisma.votacion.findMany({ where: { camara: "DIPUTADOS" }, select: { actaIdOrigen: true } })).map(
        (v) => v.actaIdOrigen,
      ),
    );
    const enCola = await clavesEnCola(prisma, TIPO_CAMBIO_VOTACION_HCDN);
    actasAProcesar = actasAProcesar.filter((id) => !existentes.has(id) && !enCola.has(id));
  }

  let totalVotaciones = 0;
  let totalVotos = 0;
  const nombresNormalizadosTocados = new Set<string>();
  for (const actaId of actasAProcesar) {
    const cabecera = cabeceraPorActa.get(actaId)!;
    await despachar(
      prisma,
      destino,
      {
        tipo: TIPO_CAMBIO_VOTACION_HCDN,
        clave: actaId,
        fuente: "hcdn_votaciones",
        resumen: `Nueva votación de Diputados (${cabecera.fecha}): ${cabecera.titulo} — ${cabecera.resultado}`,
        datos: { cabecera, filas: filasPorActa.get(actaId) ?? [] },
      },
      async (p, datos) => {
        const r = await guardarActaHcdn(p, datos, log);
        totalVotos += r.votos;
        omitidos += r.omitidos;
        r.legisladores.forEach((n) => nombresNormalizadosTocados.add(n));
      },
    );
    totalVotaciones++;
    if (totalVotaciones % 20 === 0) log(`  ...${totalVotaciones} actas procesadas`);
  }

  const resultado: ResultadoImportacion = {
    votaciones: totalVotaciones,
    legisladores: nombresNormalizadosTocados.size,
    votos: totalVotos,
    omitidos,
  };
  log(
    `Listo${destino === "cola" ? " (actas nuevas enviadas a la cola de aprobación)" : ""}. ` +
      `Legisladores: ${resultado.legisladores}. Votaciones: ${resultado.votaciones}. ` +
      `Votos individuales: ${resultado.votos}. Filas omitidas: ${resultado.omitidos}.`,
  );
  return resultado;
}

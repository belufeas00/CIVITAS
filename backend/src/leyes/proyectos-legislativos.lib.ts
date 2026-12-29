import { PrismaClient, Camara, EstadoTramiteProyecto } from "@prisma/client";
import * as cheerio from "cheerio";
import { BASE, USER_AGENT, SesionSenado, parsearFechaDDMMYYYY } from "./senado-parlamentaria.util";

export interface EventoTramite {
  camara: Camara;
  fecha: Date;
  resultado: string;
  comentario: string | null;
  nota: string | null;
}

export interface EstadoExpediente {
  expediente: string;
  tipo: string | null;
  extracto: string | null;
  eventos: EventoTramite[];
  numeroLeyFinal: string | null;
}

function mapearCamara(etiqueta: string): Camara | null {
  if (etiqueta === "SENADO") return "SENADO";
  if (etiqueta === "DIPUTADOS") return "DIPUTADOS";
  return null;
}

export async function obtenerEstadoExpediente(sesion: SesionSenado, expedienteUrl: string): Promise<EstadoExpediente> {
  const res = await fetch(`${BASE}${expedienteUrl}`, { headers: { "User-Agent": USER_AGENT, Cookie: sesion.cookie } });
  if (!res.ok) throw new Error(`No se pudo abrir la ficha del expediente ${expedienteUrl}: HTTP ${res.status}`);
  const $ = cheerio.load(await res.text());

  const filaDatos = $('table[summary^="Número de Expediente"] tbody tr').first();
  const celdas = filaDatos.find("td");
  const expediente = celdas.eq(0).text().replace(/\s+/g, " ").trim();
  const tipo = celdas.eq(2).text().replace(/\s+/g, " ").trim() || null;
  const extracto = celdas.eq(3).text().replace(/\s+/g, " ").trim() || null;

  const eventos: EventoTramite[] = [];
  let numeroLeyFinal: string | null = null;

  $("table[summary]").each((_, tabla) => {
    const resumenAttr = $(tabla).attr("summary") ?? "";
    const encabezado = $(tabla).find("thead th").first().text().trim();
    const etiquetaCamara = resumenAttr === "Resoluciones" ? encabezado : resumenAttr;
    const camara = mapearCamara(etiquetaCamara);

    const filas = $(tabla)
      .find("tbody td")
      .toArray()
      .map((td) => $(td).text().replace(/\s+/g, " ").trim());

    if (camara) {
      const fechaTexto = filas.find((f) => f.startsWith("FECHA DE SANCION"));
      const resultadoTexto = filas.find((f) => f.startsWith("SANCION:"));
      const comentarioTexto = filas.find((f) => f.startsWith("COMENTARIO:"));
      const notaTexto = filas.find((f) => f.startsWith("NOTA:"));
      const fecha = fechaTexto ? parsearFechaDDMMYYYY(fechaTexto) : null;

      if (fecha && resultadoTexto) {
        const comentario = comentarioTexto?.replace(/^COMENTARIO:\s*/i, "").trim() || null;
        const nota = notaTexto?.replace(/^NOTA:\s*/i, "").trim() || null;
        eventos.push({
          camara,
          fecha,
          resultado: resultadoTexto.replace(/^SANCION:\s*/i, "").trim(),
          comentario,
          nota,
        });
      }
    }

    if (resumenAttr === "SANCION DE LEY") {
      const fila = filas.find((f) => f.startsWith("NUMERO DE LEY"));
      if (fila) numeroLeyFinal = fila.replace(/^NUMERO DE LEY:\s*/i, "").trim();
    }
  });

  eventos.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
  return { expediente, tipo, extracto, eventos, numeroLeyFinal };
}

export function derivarEstadoTramite(estadoExpediente: EstadoExpediente): EstadoTramiteProyecto {
  if (estadoExpediente.numeroLeyFinal) return "SANCIONADO";
  const huboRechazoTotal = estadoExpediente.eventos.some((e) => /RECHAZ/i.test(e.resultado));
  if (huboRechazoTotal) return "RECHAZADO_ESTE_ANIO";
  if (estadoExpediente.eventos.length <= 1) return "MEDIA_SANCION_PENDIENTE_REVISORA";
  return "VUELTA_A_ORIGEN_CON_MODIFICACIONES";
}

export async function guardarEstadoProyecto(prisma: PrismaClient, estadoExpediente: EstadoExpediente) {
  const estado = derivarEstadoTramite(estadoExpediente);
  const camaraOrigen = estadoExpediente.eventos[0]?.camara ?? "SENADO";

  let leyId: string | null = null;
  if (estadoExpediente.numeroLeyFinal) {
    const ley = await prisma.ley.findFirst({
      where: { numeroNorma: estadoExpediente.numeroLeyFinal, tipoNorma: "Ley" },
    });
    leyId = ley?.id ?? null;
  }

  const proyecto = await prisma.proyectoLegislativo.upsert({
    where: { expediente: estadoExpediente.expediente },
    update: { camaraOrigen, tipo: estadoExpediente.tipo, extracto: estadoExpediente.extracto, estado, leyId },
    create: {
      expediente: estadoExpediente.expediente,
      camaraOrigen,
      tipo: estadoExpediente.tipo,
      extracto: estadoExpediente.extracto,
      estado,
      leyId,
    },
  });

  for (const evento of estadoExpediente.eventos) {
    await prisma.tramiteEvento.upsert({
      where: { proyectoId_camara_fecha: { proyectoId: proyecto.id, camara: evento.camara, fecha: evento.fecha } },
      update: { resultado: evento.resultado, comentario: evento.comentario, nota: evento.nota },
      create: {
        proyectoId: proyecto.id,
        camara: evento.camara,
        fecha: evento.fecha,
        resultado: evento.resultado,
        comentario: evento.comentario,
        nota: evento.nota,
      },
    });
  }

  return proyecto;
}

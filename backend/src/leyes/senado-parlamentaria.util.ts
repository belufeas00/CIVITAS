import * as cheerio from "cheerio";

export const BASE = "https://www.senado.gob.ar";
export const USER_AGENT = "Mozilla/5.0 (compatible; CivitasBot/1.0; +https://github.com/)";

export interface SesionSenado {
  cookie: string;
  token: string;
}

export async function iniciarSesionSenado(): Promise<SesionSenado> {
  const res = await fetch(`${BASE}/parlamentario/parlamentaria/`, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`No se pudo abrir sesión en senado.gob.ar: HTTP ${res.status}`);
  const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0];
  const html = await res.text();
  const $ = cheerio.load(html);
  const token = $('input[name="busqueda_proyectos[_token]"]').first().attr("value");
  if (!cookie || !token) throw new Error("No se pudo obtener la cookie/token de sesión del Senado.");
  return { cookie, token };
}

export function parsearFechaDDMMYYYY(texto: string): Date | null {
  const m = texto.trim().match(/(\d{2})-(\d{2})-(\d{4})/);
  if (!m) return null;
  const [, dia, mes, anio] = m;
  return new Date(Number(anio), Number(mes) - 1, Number(dia));
}

export function leerReferencias($: cheerio.CheerioAPI, bloque: string): string[] {
  const referencias = new Set<string>();
  $(bloque)
    .find("a[href]")
    .each((_, a) => {
      const href = $(a).attr("href")!;
      const expediente = leerExpediente(href);
      const orden = href.match(/ordenDelDiaResultadoLink\/(\d{4})\/(\d+)/);
      if (expediente) referencias.add(expediente);
      else if (orden) referencias.add(`OD-${Number(orden[2])}/${orden[1]}`);
    });
  return [...referencias];
}

export function leerExpediente(url: string): string | null {
  const m = url.match(/verExp\/(\d+)\.(\d+)\/(\w+)\//);
  return m && `${m[3]}-${Number(m[1])}/${m[2]}`;
}

export async function obtenerReferenciasActa(actaId: string): Promise<string[]> {
  const res = await fetch(`${BASE}/votaciones/detalleActa/${actaId}`, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`No se pudo abrir el acta ${actaId}: HTTP ${res.status}`);
  return leerReferencias(cheerio.load(await res.text()), 'p[style*="font-size: 18px"]');
}

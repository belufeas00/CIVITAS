const ZONA = "America/Argentina/Buenos_Aires";

export const HORA_ARGENTINA = { timeZone: ZONA };

export function diaArgentino(fecha = new Date()): string {
  return fecha.toLocaleDateString("en-CA", { timeZone: ZONA });
}

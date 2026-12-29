export const DIAS_DE_LA_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const enUtc = (dia: string, opciones: Intl.DateTimeFormatOptions) =>
  new Date(dia).toLocaleDateString("es-AR", { ...opciones, timeZone: "UTC" });

export const nombreDeMes = (mes: string) => enUtc(`${mes}-01`, { month: "long", year: "numeric" });
export const nombreDeDia = (dia: string) =>
  enUtc(dia, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export const hoyEnArgentina = (ahora = Date.now()) => new Date(ahora - 3 * 3_600_000).toISOString().slice(0, 10);

export function correrMes(mes: string, cuantos: number) {
  const [anio, numero] = mes.split("-").map(Number);
  return new Date(Date.UTC(anio, numero - 1 + cuantos, 1)).toISOString().slice(0, 7);
}

export function diasDelMes(mes: string) {
  const [anio, numero] = mes.split("-").map(Number);
  const cantidad = new Date(Date.UTC(anio, numero, 0)).getUTCDate();
  return {
    huecos: (new Date(`${mes}-01`).getUTCDay() + 6) % 7,
    dias: Array.from({ length: cantidad }, (_, i) => `${mes}-${String(i + 1).padStart(2, "0")}`),
  };
}

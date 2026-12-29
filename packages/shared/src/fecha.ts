export const fechaSinHora = (iso: string | Date) => new Date(iso).toLocaleDateString("es-AR", { timeZone: "UTC" });

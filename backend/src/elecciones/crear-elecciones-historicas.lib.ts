import { PrismaClient } from "@prisma/client";

const ELECCIONES_HISTORICAS = [
  { nombre: "Elección Presidencial 1983", anio: 1983, tipo: "PRESIDENCIAL" as const, fecha: new Date("1983-10-30") },
  { nombre: "Elección Legislativa 1985", anio: 1985, tipo: "LEGISLATIVA" as const, fecha: new Date("1985-11-03") },
  { nombre: "Elección Legislativa 1987", anio: 1987, tipo: "LEGISLATIVA" as const, fecha: new Date("1987-09-06") },
  { nombre: "Elección Presidencial 1989", anio: 1989, tipo: "PRESIDENCIAL" as const, fecha: new Date("1989-05-14") },
  { nombre: "Elección Legislativa 1991", anio: 1991, tipo: "LEGISLATIVA" as const, fecha: new Date("1991-09-08") },
  { nombre: "Elección Legislativa 1993", anio: 1993, tipo: "LEGISLATIVA" as const, fecha: new Date("1993-10-03") },
  { nombre: "Elección Presidencial 1995", anio: 1995, tipo: "PRESIDENCIAL" as const, fecha: new Date("1995-05-14") },
  { nombre: "Elección Legislativa 1997", anio: 1997, tipo: "LEGISLATIVA" as const, fecha: new Date("1997-10-26") },
  { nombre: "Elección Presidencial 1999", anio: 1999, tipo: "PRESIDENCIAL" as const, fecha: new Date("1999-10-24") },
  { nombre: "Elección Legislativa 2001", anio: 2001, tipo: "LEGISLATIVA" as const, fecha: new Date("2001-10-14") },
  { nombre: "Elección Presidencial 2003", anio: 2003, tipo: "PRESIDENCIAL" as const, fecha: new Date("2003-04-27") },
  { nombre: "Elección Legislativa 2005", anio: 2005, tipo: "LEGISLATIVA" as const, fecha: new Date("2005-10-23") },
  { nombre: "Elección Presidencial 2007", anio: 2007, tipo: "PRESIDENCIAL" as const, fecha: new Date("2007-10-28") },
  { nombre: "Elección Legislativa 2009", anio: 2009, tipo: "LEGISLATIVA" as const, fecha: new Date("2009-06-28") },
  { nombre: "Elección Presidencial 2011", anio: 2011, tipo: "PRESIDENCIAL" as const, fecha: new Date("2011-10-23") },
  { nombre: "Elección Legislativa 2013", anio: 2013, tipo: "LEGISLATIVA" as const, fecha: new Date("2013-10-27") },
  { nombre: "Elección Presidencial 2015", anio: 2015, tipo: "PRESIDENCIAL" as const, fecha: new Date("2015-10-25") },
  { nombre: "Elección Legislativa 2017", anio: 2017, tipo: "LEGISLATIVA" as const, fecha: new Date("2017-10-22") },
  { nombre: "Elección Presidencial 2019", anio: 2019, tipo: "PRESIDENCIAL" as const, fecha: new Date("2019-10-27") },
  { nombre: "Elección Legislativa 2021", anio: 2021, tipo: "LEGISLATIVA" as const, fecha: new Date("2021-11-14") },
  { nombre: "Elección Legislativa 2025", anio: 2025, tipo: "LEGISLATIVA" as const, fecha: new Date("2025-10-26") },
];

export interface ResultadoCreacionEleccionesHistoricas {
  creadas: number;
  existentes: number;
}

export async function crearEleccionesHistoricas(
  prisma: PrismaClient,
  opciones: { log?: (mensaje: string) => void } = {},
): Promise<ResultadoCreacionEleccionesHistoricas> {
  const log = opciones.log ?? (() => {});
  const resultado: ResultadoCreacionEleccionesHistoricas = { creadas: 0, existentes: 0 };

  for (const e of ELECCIONES_HISTORICAS) {
    const existente = await prisma.eleccion.findFirst({ where: { nombre: e.nombre, anio: e.anio } });
    if (existente) {
      resultado.existentes++;
      log(`Ya existe: "${e.nombre}".`);
      continue;
    }
    await prisma.eleccion.create({
      data: { nombre: e.nombre, pais: "Argentina", anio: e.anio, tipo: e.tipo, fecha: e.fecha },
    });
    resultado.creadas++;
    log(`Creada: "${e.nombre}".`);
  }

  return resultado;
}

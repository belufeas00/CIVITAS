import { PrismaClient } from "@prisma/client";
import { notificarCalendarioElectoral } from "./notificaciones.lib";

function prismaFalso(fechaEleccion: Date) {
  const creadas: { usuarioId: string; clave: string; titulo: string; cuerpo: string }[] = [];
  const prisma = {
    eleccion: {
      findMany: jest.fn(async ({ where }: any) =>
        fechaEleccion >= where.fecha.gte && fechaEleccion <= where.fecha.lte
          ? [{ id: "e1", nombre: "Elección X", fecha: fechaEleccion }]
          : [],
      ),
    },
    usuario: { findMany: jest.fn(async () => [{ id: "u1" }]) },
    notificacion: {
      findMany: jest.fn(async ({ where }: any) => creadas.filter((c) => where.clave.in.includes(c.clave))),
      createMany: jest.fn(async ({ data }: any) => {
        creadas.push(...data);
        return { count: data.length };
      }),
    },
    dispositivoPush: { findMany: jest.fn(async () => []) },
  };
  return { prisma: prisma as unknown as PrismaClient, creadas };
}

const ELECCION = new Date("2027-10-24T00:00:00.000Z");
const diasAntes = (n: number) => new Date(Date.UTC(2027, 9, 24 - n, 13));

describe("notificarCalendarioElectoral", () => {
  it("no avisa si la elección está a más de 30 días", async () => {
    const { prisma, creadas } = prismaFalso(ELECCION);
    expect(await notificarCalendarioElectoral(prisma, diasAntes(45))).toBe(0);
    expect(creadas).toHaveLength(0);
  });

  it("avisa una vez por umbral (30, 7, 1) aunque el cron corra todos los días", async () => {
    const { prisma, creadas } = prismaFalso(ELECCION);
    for (let d = 30; d >= 0; d--) await notificarCalendarioElectoral(prisma, diasAntes(d));
    expect(creadas.map((c) => c.clave)).toEqual(["eleccion:e1:30d", "eleccion:e1:7d", "eleccion:e1:1d"]);
  });

  it("si alguien se suma tarde recibe solo el umbral más chico alcanzado", async () => {
    const { prisma, creadas } = prismaFalso(ELECCION);
    await notificarCalendarioElectoral(prisma, diasAntes(3));
    expect(creadas.map((c) => c.clave)).toEqual(["eleccion:e1:7d"]);
    expect(creadas[0].titulo).toBe("Elección X: en 3 días");
  });

  it("muestra la fecha calendario de la elección sin correrla por zona horaria", async () => {
    const { prisma, creadas } = prismaFalso(ELECCION);
    await notificarCalendarioElectoral(prisma, diasAntes(1));
    expect(creadas[0].titulo).toBe("Elección X: mañana");
    expect(creadas[0].cuerpo).toContain("24/10/2027");
  });
});

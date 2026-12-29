import { PrismaClient } from "@prisma/client";
import { deserializar, despachar, encolarCambio, serializar } from "./cola-cambios.lib";

function prismaFalso() {
  const filas: Record<string, any>[] = [];
  const cambioPendiente = {
    findUnique: jest.fn(
      async ({ where }: any) =>
        filas.find((f) => f.tipo === where.tipo_clave.tipo && f.clave === where.tipo_clave.clave) ?? null,
    ),
    create: jest.fn(async ({ data }: any) => {
      const fila = { id: `id-${filas.length}`, estado: "PENDIENTE", ...data };
      filas.push(fila);
      return fila;
    }),
    update: jest.fn(async ({ where, data }: any) => {
      const fila = filas.find((f) => f.id === where.id)!;
      Object.assign(fila, data);
      return fila;
    }),
  };
  return { prisma: { cambioPendiente } as unknown as PrismaClient, filas, cambioPendiente };
}

const cambio = (datos: unknown) => ({ tipo: "t", clave: "k", fuente: "f", resumen: "r", datos });

describe("serializar / deserializar", () => {
  it("conserva las fechas como Date (también anidadas y dentro de arrays)", () => {
    const original = { fecha: new Date("2026-09-17T03:00:00.000Z"), filas: [{ d: new Date(0) }], nulo: null, n: 3 };
    const vuelta = deserializar<typeof original>(serializar(original) as any);
    expect(vuelta.fecha).toBeInstanceOf(Date);
    expect(vuelta.fecha.toISOString()).toBe("2026-09-17T03:00:00.000Z");
    expect(vuelta.filas[0].d).toBeInstanceOf(Date);
    expect(vuelta.nulo).toBeNull();
    expect(vuelta.n).toBe(3);
  });

  it("no confunde un objeto común con una fecha serializada", () => {
    const vuelta = deserializar<any>(serializar({ $fecha: "no", otro: 1 }) as any);
    expect(vuelta).toEqual({ $fecha: "no", otro: 1 });
  });
});

describe("encolarCambio", () => {
  it("crea un cambio nuevo PENDIENTE", async () => {
    const { prisma, filas } = prismaFalso();
    expect(await encolarCambio(prisma, cambio({ a: 1 }))).toBe("nuevo");
    expect(filas).toHaveLength(1);
    expect(filas[0].estado).toBe("PENDIENTE");
  });

  it("no duplica si se vuelve a detectar lo mismo", async () => {
    const { prisma, filas } = prismaFalso();
    await encolarCambio(prisma, cambio({ a: 1 }));
    expect(await encolarCambio(prisma, cambio({ a: 1 }))).toBe("sin-cambios");
    expect(filas).toHaveLength(1);
  });

  it("respeta un rechazo mientras los datos no cambien", async () => {
    const { prisma, filas } = prismaFalso();
    await encolarCambio(prisma, cambio({ a: 1 }));
    filas[0].estado = "RECHAZADO";
    expect(await encolarCambio(prisma, cambio({ a: 1 }))).toBe("rechazado-antes");
    expect(filas[0].estado).toBe("RECHAZADO");
  });

  it("vuelve a PENDIENTE con los datos nuevos si cambiaron (aunque se hubiera aprobado/rechazado)", async () => {
    const { prisma, filas } = prismaFalso();
    await encolarCambio(prisma, cambio({ a: 1 }));
    filas[0].estado = "APROBADO";
    expect(await encolarCambio(prisma, cambio({ a: 2 }))).toBe("actualizado");
    expect(filas[0].estado).toBe("PENDIENTE");
    expect(deserializar<any>(filas[0].datos)).toEqual({ a: 2 });
  });
});

describe("despachar", () => {
  it("en modo directo aplica en el momento y no encola", async () => {
    const { prisma, cambioPendiente } = prismaFalso();
    const aplicar = jest.fn(async () => {});
    expect(await despachar(prisma, "directo", cambio({ a: 1 }), aplicar)).toBe(true);
    expect(aplicar).toHaveBeenCalledWith(prisma, { a: 1 });
    expect(cambioPendiente.create).not.toHaveBeenCalled();
  });

  it("en modo cola encola y no aplica", async () => {
    const { prisma, cambioPendiente } = prismaFalso();
    const aplicar = jest.fn(async () => {});
    expect(await despachar(prisma, "cola", cambio({ a: 1 }), aplicar)).toBe(false);
    expect(aplicar).not.toHaveBeenCalled();
    expect(cambioPendiente.create).toHaveBeenCalledTimes(1);
  });
});

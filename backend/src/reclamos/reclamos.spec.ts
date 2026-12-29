import { ConflictException, NotFoundException } from "@nestjs/common";
import type { PrismaService } from "../prisma/prisma.service";
import { ReclamosService } from "./reclamos.service";

const reclamo = {
  id: "r1",
  usuarioId: "u1",
  tipo: "QUEJA",
  asunto: "Un dato",
  mensaje: "Está mal un dato",
  creadoEn: new Date(),
  respuesta: null,
  respondidoEn: null,
};

function armar(opciones: { actualizados?: number; existe?: boolean; avisoFalla?: boolean } = {}) {
  const { actualizados = 1, existe = true, avisoFalla = false } = opciones;
  const createMany = jest.fn().mockResolvedValue({});
  const prisma = {
    reclamo: {
      create: jest.fn().mockResolvedValue(reclamo),
      updateMany: jest.fn().mockResolvedValue({ count: actualizados }),
      findUnique: jest.fn().mockResolvedValue(existe ? reclamo : null),
    },
    usuario: {
      findMany: avisoFalla
        ? jest.fn().mockRejectedValue(new Error("sin conexión"))
        : jest.fn().mockResolvedValue([{ id: "admin1" }, { id: "admin2" }]),
    },
    notificacion: { findMany: jest.fn().mockResolvedValue([]), createMany },
    dispositivoPush: { findMany: jest.fn().mockResolvedValue([]) },
  };
  const avisados = () =>
    createMany.mock.calls.flatMap(([{ data }]) => data.map((n: { usuarioId: string }) => n.usuarioId));
  return { servicio: new ReclamosService(prisma as unknown as PrismaService), prisma, avisados };
}

const datos = { tipo: "QUEJA" as const, asunto: "Un dato", mensaje: "Está mal un dato" };

describe("ReclamosService", () => {
  it("un mensaje nuevo avisa a todos los administradores", async () => {
    const { servicio, prisma, avisados } = armar();
    await servicio.crear("u1", datos);
    expect(prisma.usuario.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { rol: "ADMIN" } }));
    expect(avisados()).toEqual(["admin1", "admin2"]);
  });

  it("la respuesta avisa solo a quien escribió", async () => {
    const { servicio, avisados } = armar();
    await servicio.responder("r1", "Corregido");
    expect(avisados()).toEqual(["u1"]);
  });

  it("no se responde dos veces ni se responde un mensaje inexistente", async () => {
    const repetido = armar({ actualizados: 0 });
    await expect(repetido.servicio.responder("r1", "Otra")).rejects.toThrow(ConflictException);
    expect(repetido.avisados()).toEqual([]);
    await expect(armar({ actualizados: 0, existe: false }).servicio.responder("x", "Hola")).rejects.toThrow(
      NotFoundException,
    );
  });

  it("si falla el aviso, el mensaje igual queda guardado", async () => {
    const { servicio } = armar({ avisoFalla: true });
    jest.spyOn(servicio["logger"], "error").mockImplementation(() => {});
    await expect(servicio.crear("u1", datos)).resolves.toEqual(expect.objectContaining({ id: "r1" }));
  });
});

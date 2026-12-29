import { PrismaClient } from "@prisma/client";
import { actualizarEstadoFuentes } from "../src/fuentes/actualizar-estado-fuentes.lib";

const prisma = new PrismaClient();

actualizarEstadoFuentes(prisma, { log: (mensaje) => console.log(mensaje) })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

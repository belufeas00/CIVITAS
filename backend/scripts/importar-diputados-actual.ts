import { PrismaClient } from "@prisma/client";
import { importarNominaDiputadosActual } from "../src/legislatura/importar-diputados-actual.lib";

const prisma = new PrismaClient();

importarNominaDiputadosActual(prisma, { log: (mensaje) => console.log(mensaje) })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

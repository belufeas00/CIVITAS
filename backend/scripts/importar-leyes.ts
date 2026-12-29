import { PrismaClient } from "@prisma/client";
import { importarLeyes } from "../src/leyes/importar-leyes.lib";

const prisma = new PrismaClient();

importarLeyes(prisma, { log: (mensaje) => console.log(mensaje) })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from "@prisma/client";
import { importarSenadoresVigentes } from "../src/legislatura/importar-senadores-vigentes.lib";

const prisma = new PrismaClient();

importarSenadoresVigentes(prisma, { log: (mensaje) => console.log(mensaje) })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

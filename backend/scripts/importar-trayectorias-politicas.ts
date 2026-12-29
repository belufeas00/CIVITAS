import { PrismaClient } from "@prisma/client";
import { importarTrayectoriasPoliticas } from "../src/legislatura/importar-trayectorias-politicas.lib";

const prisma = new PrismaClient();

importarTrayectoriasPoliticas(prisma, { log: (mensaje) => console.log(mensaje) })
  .then((resultado) => {
    console.log("Resultado:", resultado);
  })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

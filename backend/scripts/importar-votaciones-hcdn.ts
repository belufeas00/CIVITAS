import { PrismaClient } from "@prisma/client";
import { importarVotacionesHcdn } from "../src/legislatura/importar-votaciones.lib";

const prisma = new PrismaClient();

importarVotacionesHcdn(prisma, {
  incluirHistorico: process.argv.includes("--historico"),
  log: (mensaje) => console.log(mensaje),
})
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

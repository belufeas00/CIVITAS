import { PrismaClient } from "@prisma/client";
import { importarVotacionesSenado } from "../src/legislatura/importar-votaciones-senado.lib";

const prisma = new PrismaClient();
const argHistorico = process.argv.find((a) => a.startsWith("--historico"));
const anioDesde = argHistorico?.includes("=") ? Number(argHistorico.split("=")[1]) : undefined;

importarVotacionesSenado(prisma, {
  incluirHistorico: Boolean(argHistorico),
  anioDesde,
  log: (mensaje) => console.log(mensaje),
})
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

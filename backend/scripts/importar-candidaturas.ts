import { PrismaClient } from "@prisma/client";
import { importarCandidaturas } from "../src/legislatura/importar-candidaturas.lib";

const prisma = new PrismaClient();
const argAnios = process.argv.find((a) => a.startsWith("--anios="));
const anios = argAnios ? argAnios.replace("--anios=", "").split(",").map(Number) : undefined;

importarCandidaturas(prisma, { anios, log: (mensaje) => console.log(mensaje) })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from "@prisma/client";
import { importarCandidaturasPresidenciales } from "../src/legislatura/importar-candidaturas-presidenciales.lib";

const prisma = new PrismaClient();

importarCandidaturasPresidenciales(prisma, { log: (mensaje) => console.log(mensaje) })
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

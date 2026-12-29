import { PrismaClient } from "@prisma/client";
import { vincularCandidatosConLegisladores } from "../src/legislatura/vincular-candidatos-legisladores.lib";

const prisma = new PrismaClient();

vincularCandidatosConLegisladores(prisma, { log: (mensaje) => console.log(mensaje) })
  .then((resultado) => console.log(resultado))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

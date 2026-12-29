import { PrismaClient } from "@prisma/client";
import { importarEleccion2023 } from "../src/elecciones/importar-eleccion-2023.lib";

const prisma = new PrismaClient();

importarEleccion2023(prisma, { log: (mensaje) => console.log(mensaje) })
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

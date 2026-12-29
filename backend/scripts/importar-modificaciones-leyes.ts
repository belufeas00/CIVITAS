import { PrismaClient } from "@prisma/client";
import { importarModificacionesLeyes } from "../src/leyes/importar-modificaciones-leyes.lib";

const prisma = new PrismaClient();

importarModificacionesLeyes(prisma, { log: (mensaje) => console.log(mensaje) })
  .then((resultado) => console.log(resultado))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

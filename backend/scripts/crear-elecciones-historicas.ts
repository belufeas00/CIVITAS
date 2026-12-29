import { PrismaClient } from "@prisma/client";
import { crearEleccionesHistoricas } from "../src/elecciones/crear-elecciones-historicas.lib";

const prisma = new PrismaClient();

crearEleccionesHistoricas(prisma, { log: (mensaje) => console.log(mensaje) })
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

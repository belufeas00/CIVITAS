import { PrismaClient } from "@prisma/client";
import { importarPreguntasAfinidad2023 } from "../src/afinidad/importar-preguntas-afinidad-2023.lib";

const prisma = new PrismaClient();

importarPreguntasAfinidad2023(prisma, { log: (mensaje) => console.log(mensaje) })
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

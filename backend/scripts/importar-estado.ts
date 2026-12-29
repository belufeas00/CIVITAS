import { readFileSync } from "fs";
import { PrismaClient } from "@prisma/client";
import { ArchivoEstado, importarEstado } from "../src/estado/importar-estado.lib";

const prisma = new PrismaClient();
const ruta = process.argv[2];

if (!ruta) {
  console.error("Uso: npm run importar:estado -- <archivo.json>");
  process.exit(1);
}

(async () => {
  const archivo = JSON.parse(readFileSync(ruta, "utf8")) as ArchivoEstado;
  await importarEstado(prisma, archivo, console.log);
})()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

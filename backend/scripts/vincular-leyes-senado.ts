import { PrismaClient } from "@prisma/client";
import { vincularLeyesConSenado } from "../src/leyes/vincular-leyes-senado.lib";

const prisma = new PrismaClient();
const argLimite = process.argv.find((a) => a.startsWith("--limite="));
const limite = argLimite ? Number(argLimite.replace("--limite=", "")) : undefined;

vincularLeyesConSenado(prisma, { limite, log: (mensaje) => console.log(mensaje) })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { readFileSync } from "fs";
import { join } from "path";
import { PrismaClient } from "@prisma/client";
import { importarEstado } from "../src/estado/importar-estado.lib";
import { vincularCandidatosConLegisladores } from "../src/legislatura/vincular-candidatos-legisladores.lib";
import { vincularDniDeLegisladores } from "../src/legislatura/vincular-dni-legisladores.lib";

const prisma = new PrismaClient();

async function main() {
  console.log("1. Una sola ficha por legislador en funciones...");
  console.log(await vincularDniDeLegisladores(prisma, { log: console.log }));

  console.log("2. Candidatos presidenciales que también son legisladores...");
  console.log(await vincularCandidatosConLegisladores(prisma, { log: console.log }));

  console.log("3. Organigrama del Estado...");
  const archivo = join(__dirname, "../datos/estado/organigrama.json");
  await importarEstado(prisma, JSON.parse(readFileSync(archivo, "utf8")), console.log);

  console.log("4. Color del Frente de Izquierda (era el mismo rojo que el de la UCR)...");
  const { count } = await prisma.partidoPolitico.updateMany({
    where: { siglas: "FIT-U", colorHex: "#DC2626" },
    data: { colorHex: "#881337" },
  });
  console.log(`   Partidos actualizados: ${count}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

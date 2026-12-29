import { PrismaClient } from "@prisma/client";
import { ejecutarImportador, IMPORTADORES } from "../src/cambios/importadores";

const prisma = new PrismaClient();
const id = process.argv[2];

(async () => {
  if (!id || id === "--listar") {
    console.log("Importadores disponibles:");
    for (const i of IMPORTADORES) console.log(`  ${i.id.padEnd(24)} ${i.nombre} (${i.frecuencia})`);
    return;
  }
  const importador = IMPORTADORES.find((i) => i.id === id);
  if (!importador) {
    console.error(`No existe el importador "${id}". Usá --listar para ver los disponibles.`);
    process.exitCode = 1;
    return;
  }
  const ok = await ejecutarImportador(prisma, importador, "cola", console.log, (m, e) => console.error(m, e));
  const pendientes = await prisma.cambioPendiente.count({ where: { estado: "PENDIENTE", fuente: id } });
  console.log(`${ok ? "OK" : "FALLÓ (ver alerta en el panel)"} — pendientes de "${id}" en la cola: ${pendientes}`);
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

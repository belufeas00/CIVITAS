import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";
import { importarActaSenado } from "../src/legislatura/importar-votaciones-senado.lib";

type Lista = Record<string, { acta: string; confirmada: boolean } | null>;

async function main(prisma: PrismaClient) {
  const aplicar = process.argv.includes("--aplicar");
  const lista: Lista = JSON.parse(readFileSync(join(__dirname, "datos/votaciones-leyes-senado.json"), "utf8"));

  const cargarVotaciones = async () =>
    new Map(
      (await prisma.votacion.findMany({ where: { camara: "SENADO" }, select: { id: true, actaIdOrigen: true } })).map(
        (v) => [v.actaIdOrigen, v.id],
      ),
    );
  let votaciones = await cargarVotaciones();
  const faltantes = [...new Set(Object.values(lista).flatMap((v) => (v && !votaciones.has(v.acta) ? v.acta : [])))];
  if (faltantes.length > 0) console.log(`Actas que faltan en la base: ${faltantes.join(", ")}.`);
  if (aplicar && faltantes.length > 0) {
    for (const acta of faltantes) await importarActaSenado(prisma, acta);
    votaciones = await cargarVotaciones();
  }

  const leyes = await prisma.ley.findMany({
    where: { tipoNorma: "Ley", numeroNorma: { in: Object.keys(lista) } },
    select: { id: true, numeroNorma: true, votacionSenadoId: true, votacionSenadoConfirmada: true },
  });
  const cuenta = { agregadas: 0, cambiadas: 0, quitadas: 0, confirmadas: 0, "sin cambios": 0 };
  const cambios: { id: string; votacionSenadoId: string | null; votacionSenadoConfirmada: boolean }[] = [];
  for (const ley of leyes) {
    const dato = lista[ley.numeroNorma];
    const votacionSenadoId = dato ? (votaciones.get(dato.acta) ?? null) : null;
    const votacionSenadoConfirmada = votacionSenadoId !== null && dato!.confirmada;
    if (votacionSenadoId === ley.votacionSenadoId && votacionSenadoConfirmada === ley.votacionSenadoConfirmada) {
      cuenta["sin cambios"]++;
      continue;
    }
    if (!ley.votacionSenadoId) cuenta.agregadas++;
    else if (!votacionSenadoId) cuenta.quitadas++;
    else if (votacionSenadoId !== ley.votacionSenadoId) cuenta.cambiadas++;
    else cuenta.confirmadas++;
    cambios.push({ id: ley.id, votacionSenadoId, votacionSenadoConfirmada });
  }

  console.log(`${leyes.length} leyes revisadas:`, cuenta);
  if (!aplicar) return console.log("No se modificó nada. Para aplicarlo: --aplicar");

  await prisma.$executeRaw`
    UPDATE "Ley" l
    SET "votacionSenadoId" = c."votacionSenadoId", "votacionSenadoConfirmada" = c."votacionSenadoConfirmada"
    FROM jsonb_to_recordset(${JSON.stringify(cambios)}::jsonb)
      AS c(id text, "votacionSenadoId" text, "votacionSenadoConfirmada" boolean)
    WHERE l.id = c.id`;
  console.log("Listo.");
}

const prisma = new PrismaClient();
main(prisma)
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

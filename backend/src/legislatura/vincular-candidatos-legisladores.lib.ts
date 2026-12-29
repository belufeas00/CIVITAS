import { PrismaClient } from "@prisma/client";
import { normalizarNombre } from "./texto.util";

function coincideConCandidatura(
  candidato: { nombre: string; apellido: string },
  nombreCompletoFuente: string,
): boolean {
  const [apellidoFuente, ...restoNombre] = nombreCompletoFuente.split(",");
  const apellidoFuenteNorm = normalizarNombre(apellidoFuente ?? "");
  const primeraPalabraNombreFuente = normalizarNombre(restoNombre.join(",").trim()).split(" ")[0] ?? "";

  return (
    apellidoFuenteNorm === normalizarNombre(candidato.apellido) &&
    primeraPalabraNombreFuente === normalizarNombre(candidato.nombre)
  );
}

export interface ResultadoVinculacionCandidatosLegisladores {
  candidatosRevisados: number;
  sinCandidaturaPresidencialPropia: number;
  sinCandidaturaCoincidente: number;
  candidaturaVinculadaAhora: number;
  candidaturaYaVinculada: number;
  candidaturaSinLegislador: number;
  legisladorYaVinculado: number;
  legisladorVinculadoAhora: number;
}

export async function vincularCandidatosConLegisladores(
  prisma: PrismaClient,
  opciones: { log?: (mensaje: string) => void } = {},
): Promise<ResultadoVinculacionCandidatosLegisladores> {
  const log = opciones.log ?? (() => {});
  const resultado: ResultadoVinculacionCandidatosLegisladores = {
    candidatosRevisados: 0,
    sinCandidaturaPresidencialPropia: 0,
    sinCandidaturaCoincidente: 0,
    candidaturaVinculadaAhora: 0,
    candidaturaYaVinculada: 0,
    candidaturaSinLegislador: 0,
    legisladorYaVinculado: 0,
    legisladorVinculadoAhora: 0,
  };

  const candidatos = await prisma.candidato.findMany({
    include: {
      legislador: true,
      elecciones: { include: { eleccion: true, cargo: true } },
    },
  });

  for (const candidato of candidatos) {
    resultado.candidatosRevisados++;

    const candidaturaPresidencial = candidato.elecciones.find((ce) => ce.cargo.nombre === "Presidente");
    if (!candidaturaPresidencial) {
      resultado.sinCandidaturaPresidencialPropia++;
      continue;
    }

    const anio = candidaturaPresidencial.eleccion.anio;

    const candidaturasDelAnio = await prisma.candidatura.findMany({
      where: { anio, cargo: "PRESIDENTE Y VICEPRESIDENTE", subcategoria: "PRESIDENTE" },
    });
    const match = candidaturasDelAnio.find((c) => coincideConCandidatura(candidato, c.nombreCompleto));

    if (!match) {
      resultado.sinCandidaturaCoincidente++;
      log(`  Sin Candidatura ${anio} "PRESIDENTE" que matchee a ${candidato.nombre} ${candidato.apellido}.`);
      continue;
    }

    if (match.candidatoId === candidato.id) {
      resultado.candidaturaYaVinculada++;
    } else {
      await prisma.candidatura.update({ where: { id: match.id }, data: { candidatoId: candidato.id } });
      resultado.candidaturaVinculadaAhora++;
      log(`  Candidatura ${anio} ↔ candidato ${candidato.nombre} ${candidato.apellido}.`);
    }

    if (!match.legisladorId) {
      resultado.candidaturaSinLegislador++;
      continue;
    }

    if (candidato.legislador?.id === match.legisladorId) {
      resultado.legisladorYaVinculado++;
      continue;
    }

    await prisma.legislador.update({
      where: { id: match.legisladorId },
      data: { candidatoId: candidato.id },
    });
    resultado.legisladorVinculadoAhora++;
    log(`  Legislador ${match.legisladorId} ↔ candidato ${candidato.nombre} ${candidato.apellido} (Elección ${anio}).`);
  }

  return resultado;
}

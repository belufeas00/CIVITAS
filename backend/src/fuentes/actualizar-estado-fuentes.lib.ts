import { PrismaClient } from "@prisma/client";

const CKAN_INFOLEG_URL = "https://datos.jus.gob.ar/api/3/action/package_show?id=base-de-datos-legislativos-infoleg";
const RECURSO_INFOLEG_ZIP = "Base Infoleg Normativa Nacional";

const PUBLICACION_CANDIDATURAS: Partial<Record<number, Date>> = {
  2023: new Date("2023-09-14"),
  2025: new Date("2025-10-14"),
};

async function obtenerFechaInfolegDesdeCkan(): Promise<Date | null> {
  try {
    const res = await fetch(CKAN_INFOLEG_URL);
    if (!res.ok) return null;
    const json = await res.json();
    const recurso = (json.result?.resources ?? []).find((r: { name: string }) => r.name === RECURSO_INFOLEG_ZIP);
    return recurso?.last_modified ? new Date(recurso.last_modified) : null;
  } catch {
    return null;
  }
}

interface EstadoFuenteDatos {
  fechaDatoMasReciente: Date | null;
  fechaPublicadaFuente: Date | null;
  confiable: boolean;
  detalle: string;
}

async function upsertEstado(prisma: PrismaClient, fuente: string, datos: EstadoFuenteDatos) {
  await prisma.fuenteEstado.upsert({
    where: { fuente },
    update: { ultimaEjecucionEn: new Date(), ...datos },
    create: { fuente, ...datos },
  });
}

export async function actualizarEstadoFuentes(
  prisma: PrismaClient,
  opciones: { log?: (mensaje: string) => void } = {},
): Promise<void> {
  const log = opciones.log ?? (() => {});

  const maxVotosDiputados = await prisma.votacion.aggregate({ where: { camara: "DIPUTADOS" }, _max: { fecha: true } });
  await upsertEstado(prisma, "hcdn_votaciones", {
    fechaDatoMasReciente: maxVotosDiputados._max.fecha,
    fechaPublicadaFuente: null,
    confiable: false,
    detalle:
      "datos.hcdn.gob.ar (CKAN) publica 'last_modified' por recurso, pero está congelado en 2020-02-03 pese a que el dataset sigue activo — no se usa. Se muestra la fecha de la votación más reciente que tenemos cargada.",
  });

  const maxVotosSenado = await prisma.votacion.aggregate({ where: { camara: "SENADO" }, _max: { fecha: true } });
  await upsertEstado(prisma, "senado_votaciones", {
    fechaDatoMasReciente: maxVotosSenado._max.fecha,
    fechaPublicadaFuente: null,
    confiable: false,
    detalle:
      "senado.gob.ar no publica una fecha de actualización del dataset (se scrapea HTML). Se muestra la fecha de la votación más reciente que tenemos cargada.",
  });

  const maxNominaDiputados = await prisma.legislador.aggregate({
    where: { camara: "DIPUTADOS" },
    _max: { bloqueActualDesde: true },
  });
  await upsertEstado(prisma, "hcdn_nomina_diputados", {
    fechaDatoMasReciente: maxNominaDiputados._max.bloqueActualDesde,
    fechaPublicadaFuente: null,
    confiable: false,
    detalle:
      "hcdn.gob.ar/diputados no publica fecha de última actualización de la nómina — se lee tal cual figura al momento de la corrida.",
  });

  const maxNominaSenadores = await prisma.legislador.aggregate({
    where: { camara: "SENADO" },
    _max: { bloqueActualDesde: true },
  });
  await upsertEstado(prisma, "senado_nomina_vigentes", {
    fechaDatoMasReciente: maxNominaSenadores._max.bloqueActualDesde,
    fechaPublicadaFuente: null,
    confiable: false,
    detalle:
      "senado.gob.ar no publica fecha de última actualización del listado de vigentes — se lee tal cual figura al momento de la corrida.",
  });

  const maxBoletinLeyes = await prisma.ley.aggregate({ _max: { fechaBoletin: true } });
  const fechaInfolegCkan = await obtenerFechaInfolegDesdeCkan();
  await upsertEstado(prisma, "infoleg_leyes", {
    fechaDatoMasReciente: maxBoletinLeyes._max.fechaBoletin,
    fechaPublicadaFuente: fechaInfolegCkan,
    confiable: true,
    detalle:
      "datos.jus.gob.ar (CKAN) publica 'last_modified' del recurso ZIP y coincidió con la fecha de actualización mostrada en la página del dataset — confiable.",
  });

  const aniosCandidaturas = await prisma.candidatura.findMany({ distinct: ["anio"], select: { anio: true } });
  for (const { anio } of aniosCandidaturas) {
    await upsertEstado(prisma, `cne_candidaturas_${anio}`, {
      fechaDatoMasReciente: null,
      fechaPublicadaFuente: PUBLICACION_CANDIDATURAS[anio] ?? null,
      confiable: true,
      detalle: `electoral.gob.ar — archivo estático publicado tras el cierre de listas de ${anio}, no se vuelve a actualizar.`,
    });
  }

  log("Estado de fuentes actualizado.");
}

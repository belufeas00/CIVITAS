import { PrismaClient } from "@prisma/client";
import { TrayectoriaEntradaSeed } from "./trayectorias/tipos";
import { TRAYECTORIA_BULLRICH } from "./trayectorias/bullrich-patricia";
import { TRAYECTORIA_MILEI } from "./trayectorias/milei-javier";
import { TRAYECTORIA_VILLARRUEL } from "./trayectorias/villarruel-victoria";
import { TRAYECTORIA_MASSA } from "./trayectorias/massa-sergio";
import { TRAYECTORIA_ROSSI } from "./trayectorias/rossi-agustin";
import { TRAYECTORIA_SCHIARETTI } from "./trayectorias/schiaretti-juan";
import { TRAYECTORIA_RANDAZZO } from "./trayectorias/randazzo-florencio";
import { TRAYECTORIA_BREGMAN } from "./trayectorias/bregman-myriam";
import { TRAYECTORIA_DELCANO } from "./trayectorias/delcano-nicolas";
import { TRAYECTORIA_PETRI } from "./trayectorias/petri-luis";
import { TRAYECTORIA_FERNANDEZ_CRISTINA } from "./trayectorias/fernandez-cristina";
import { TRAYECTORIA_FERNANDEZ_ALBERTO } from "./trayectorias/fernandez-alberto";
import { TRAYECTORIA_MACRI } from "./trayectorias/macri-mauricio";
import { TRAYECTORIA_PICHETTO } from "./trayectorias/pichetto-miguel";
import { TRAYECTORIA_LAVAGNA } from "./trayectorias/lavagna-roberto";
import { TRAYECTORIA_URTUBEY } from "./trayectorias/urtubey-juan";
import { TRAYECTORIA_GOMEZCENTURION } from "./trayectorias/gomezcenturion-juanjose";
import { TRAYECTORIA_HOTTON } from "./trayectorias/hotton-cynthia";
import { TRAYECTORIA_ESPERT } from "./trayectorias/espert-joseluis";
import { TRAYECTORIA_ROSALES } from "./trayectorias/rosales-luis";
import { TRAYECTORIA_DELPLA } from "./trayectorias/delpla-romina";
import { TRAYECTORIA_SCIOLI } from "./trayectorias/scioli-daniel";
import { TRAYECTORIA_ZANNINI } from "./trayectorias/zannini-carlos";
import { TRAYECTORIA_MICHETTI } from "./trayectorias/michetti-gabriela";
import { TRAYECTORIA_RUBERTOSAENZ } from "./trayectorias/rubertosaenz-gustavo";
import { TRAYECTORIA_BOUDOU } from "./trayectorias/boudou-amado";
import { TRAYECTORIA_BINNER } from "./trayectorias/binner-hermes";
import { TRAYECTORIA_MORANDINI } from "./trayectorias/morandini-norma";
import { TRAYECTORIA_ALFONSIN } from "./trayectorias/alfonsin-ricardo";
import { TRAYECTORIA_GONZALEZFRAGA } from "./trayectorias/gonzalezfraga-javier";
import { TRAYECTORIA_CARRIO } from "./trayectorias/carrio-elisa";
import { TRAYECTORIA_PEREZ } from "./trayectorias/perez-jose";
import { TRAYECTORIA_RODRIGUEZSAA } from "./trayectorias/rodriguezsaa-adolfo";
import { TRAYECTORIA_NEGRE } from "./trayectorias/negre-liliana";
import { TRAYECTORIA_STOLBIZER } from "./trayectorias/stolbizer-margarita";
import { TRAYECTORIA_OLAVIAGA } from "./trayectorias/olaviaga-miguel";
import { TRAYECTORIA_RODRIGUEZSAA_ALBERTO } from "./trayectorias/rodriguezsaa-alberto";
import { TRAYECTORIA_VERNET } from "./trayectorias/vernet-josemaria";
import { TRAYECTORIA_DUHALDE } from "./trayectorias/duhalde-eduardo";
import { TRAYECTORIA_DASNEVES } from "./trayectorias/dasneves-mario";
import { TRAYECTORIA_WERMUS } from "./trayectorias/wermus-jose";
import { TRAYECTORIA_CASTILLO } from "./trayectorias/castillo-christian";

const TODAS_LAS_TRAYECTORIAS: TrayectoriaEntradaSeed[] = [
  ...TRAYECTORIA_BULLRICH,
  ...TRAYECTORIA_MILEI,
  ...TRAYECTORIA_VILLARRUEL,
  ...TRAYECTORIA_MASSA,
  ...TRAYECTORIA_ROSSI,
  ...TRAYECTORIA_SCHIARETTI,
  ...TRAYECTORIA_RANDAZZO,
  ...TRAYECTORIA_BREGMAN,
  ...TRAYECTORIA_DELCANO,
  ...TRAYECTORIA_PETRI,
  ...TRAYECTORIA_FERNANDEZ_CRISTINA,
  ...TRAYECTORIA_FERNANDEZ_ALBERTO,
  ...TRAYECTORIA_MACRI,
  ...TRAYECTORIA_PICHETTO,
  ...TRAYECTORIA_LAVAGNA,
  ...TRAYECTORIA_URTUBEY,
  ...TRAYECTORIA_GOMEZCENTURION,
  ...TRAYECTORIA_HOTTON,
  ...TRAYECTORIA_ESPERT,
  ...TRAYECTORIA_ROSALES,
  ...TRAYECTORIA_DELPLA,
  ...TRAYECTORIA_SCIOLI,
  ...TRAYECTORIA_ZANNINI,
  ...TRAYECTORIA_MICHETTI,
  ...TRAYECTORIA_RUBERTOSAENZ,
  ...TRAYECTORIA_BOUDOU,
  ...TRAYECTORIA_BINNER,
  ...TRAYECTORIA_MORANDINI,
  ...TRAYECTORIA_ALFONSIN,
  ...TRAYECTORIA_GONZALEZFRAGA,
  ...TRAYECTORIA_CARRIO,
  ...TRAYECTORIA_PEREZ,
  ...TRAYECTORIA_RODRIGUEZSAA,
  ...TRAYECTORIA_NEGRE,
  ...TRAYECTORIA_STOLBIZER,
  ...TRAYECTORIA_OLAVIAGA,
  ...TRAYECTORIA_RODRIGUEZSAA_ALBERTO,
  ...TRAYECTORIA_VERNET,
  ...TRAYECTORIA_DUHALDE,
  ...TRAYECTORIA_DASNEVES,
  ...TRAYECTORIA_WERMUS,
  ...TRAYECTORIA_CASTILLO,
];

export interface ResultadoImportacionTrayectorias {
  filasEnSeeds: number;
  creadas: number;
  actualizadas: number;
  sinCambios: number;
  vinculadasALegislador: number;
}

export async function importarTrayectoriasPoliticas(
  prisma: PrismaClient,
  opciones: { log?: (mensaje: string) => void } = {},
): Promise<ResultadoImportacionTrayectorias> {
  const log = opciones.log ?? (() => {});
  const resultado: ResultadoImportacionTrayectorias = {
    filasEnSeeds: TODAS_LAS_TRAYECTORIAS.length,
    creadas: 0,
    actualizadas: 0,
    sinCambios: 0,
    vinculadasALegislador: 0,
  };

  for (const entrada of TODAS_LAS_TRAYECTORIAS) {
    const legislador = entrada.dni ? await prisma.legislador.findUnique({ where: { dni: entrada.dni } }) : null;
    if (legislador) resultado.vinculadasALegislador++;

    const datos = {
      dni: entrada.dni,
      nombreCompleto: entrada.nombreCompleto,
      orden: entrada.orden,
      periodoTexto: entrada.periodoTexto,
      fechaInicio: entrada.fechaInicio ? new Date(entrada.fechaInicio) : null,
      fechaFin: entrada.fechaFin ? new Date(entrada.fechaFin) : null,
      cargo: entrada.cargo,
      partido: entrada.partido,
      comoLlego: entrada.comoLlego,
      nivelFuente: entrada.nivelFuente,
      fuenteDescripcion: entrada.fuenteDescripcion,
      fuenteUrl: entrada.fuenteUrl,
      nota: entrada.nota,
      legisladorId: legislador?.id ?? null,
    };

    const existente = await prisma.trayectoriaPolitica.findFirst({
      where: { nombreCompleto: entrada.nombreCompleto, orden: entrada.orden },
    });

    if (!existente) {
      await prisma.trayectoriaPolitica.create({ data: datos });
      resultado.creadas++;
      log(`Creada: ${entrada.nombreCompleto} #${entrada.orden} — ${entrada.cargo} (${entrada.periodoTexto})`);
      continue;
    }

    const cambio =
      existente.periodoTexto !== datos.periodoTexto ||
      existente.cargo !== datos.cargo ||
      existente.partido !== datos.partido ||
      existente.comoLlego !== datos.comoLlego ||
      existente.nivelFuente !== datos.nivelFuente ||
      existente.fuenteDescripcion !== datos.fuenteDescripcion ||
      existente.fuenteUrl !== datos.fuenteUrl ||
      existente.nota !== datos.nota ||
      existente.legisladorId !== datos.legisladorId;

    if (cambio) {
      await prisma.trayectoriaPolitica.update({ where: { id: existente.id }, data: datos });
      resultado.actualizadas++;
      log(`Actualizada: ${entrada.nombreCompleto} #${entrada.orden} — ${entrada.cargo}`);
    } else {
      resultado.sinCambios++;
    }
  }

  return resultado;
}

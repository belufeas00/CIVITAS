import { PrismaClient } from "@prisma/client";
import { importarNominaDiputadosActual } from "../legislatura/importar-diputados-actual.lib";
import { importarSenadoresVigentes } from "../legislatura/importar-senadores-vigentes.lib";
import { importarVotacionesHcdn } from "../legislatura/importar-votaciones.lib";
import { importarVotacionesSenado } from "../legislatura/importar-votaciones-senado.lib";
import { importarLeyes } from "../leyes/importar-leyes.lib";
import { importarModificacionesLeyes } from "../leyes/importar-modificaciones-leyes.lib";
import { vincularLeyesConSenado } from "../leyes/vincular-leyes-senado.lib";
import { actualizarEstadoFuentes } from "../fuentes/actualizar-estado-fuentes.lib";
import { FUENTE_AGENDA_SENADO, importarAgendaSenado } from "../estado/importar-agenda-senado.lib";
import { DestinoImportacion, registrarAlertaImportador } from "./cola-cambios.lib";

type Log = (mensaje: string) => void;

export interface Importador {
  id: string;
  nombre: string;
  frecuencia: "diaria" | "semanal";
  ejecutar: (prisma: PrismaClient, destino: DestinoImportacion, log: Log) => Promise<unknown>;
}

export const IMPORTADORES: Importador[] = [
  {
    id: FUENTE_AGENDA_SENADO,
    nombre: "Agenda del Senado (se publica sin aprobación)",
    frecuencia: "diaria",
    ejecutar: (prisma, _destino, log) => importarAgendaSenado(prisma, { log }),
  },
  {
    id: "hcdn_votaciones",
    nombre: "Votaciones de Diputados (HCDN)",
    frecuencia: "diaria",
    ejecutar: (prisma, destino, log) => importarVotacionesHcdn(prisma, { destino, log }),
  },
  {
    id: "senado_votaciones",
    nombre: "Votaciones del Senado",
    frecuencia: "diaria",
    ejecutar: (prisma, destino, log) => importarVotacionesSenado(prisma, { destino, log }),
  },
  {
    id: "hcdn_nomina",
    nombre: "Nómina vigente de Diputados",
    frecuencia: "diaria",
    ejecutar: (prisma, destino, log) => importarNominaDiputadosActual(prisma, { destino, log }),
  },
  {
    id: "senado_nomina",
    nombre: "Nómina vigente del Senado",
    frecuencia: "diaria",
    ejecutar: (prisma, destino, log) => importarSenadoresVigentes(prisma, { destino, log }),
  },
  {
    id: "senado_vinculo_leyes",
    nombre: "Vínculo leyes ↔ votaciones del Senado",
    frecuencia: "diaria",
    ejecutar: (prisma, destino, log) => vincularLeyesConSenado(prisma, { limite: 40, destino, log }),
  },
  {
    id: "infoleg_leyes",
    nombre: "Catálogo de leyes (Infoleg)",
    frecuencia: "semanal",
    ejecutar: (prisma, destino, log) => importarLeyes(prisma, { destino, log }),
  },
  {
    id: "infoleg_modificaciones",
    nombre: "Modificaciones entre leyes (Infoleg)",
    frecuencia: "semanal",
    ejecutar: (prisma, destino, log) => importarModificacionesLeyes(prisma, { destino, log }),
  },
];

export async function ejecutarImportador(
  prisma: PrismaClient,
  importador: Importador,
  destino: DestinoImportacion,
  log: Log,
  logError: (mensaje: string, error: Error) => void,
): Promise<boolean> {
  log(`Iniciando: ${importador.nombre} (destino: ${destino})...`);
  try {
    const resultado = await importador.ejecutar(prisma, destino, log);
    log(`${importador.nombre} completo: ${JSON.stringify(resultado)}`);
    return true;
  } catch (error) {
    logError(`Falló: ${importador.nombre}.`, error as Error);
    await registrarAlertaImportador(
      prisma,
      importador.id,
      `Falló el importador "${importador.nombre}" — no se pudo revisar si hay información nueva.`,
      error,
    ).catch(() => {});
    return false;
  }
}

export async function ejecutarImportadoresProgramados(
  prisma: PrismaClient,
  frecuencia: Importador["frecuencia"],
  destino: DestinoImportacion,
  log: Log,
  logError: (mensaje: string, error: Error) => void,
) {
  for (const importador of IMPORTADORES.filter((i) => i.frecuencia === frecuencia)) {
    await ejecutarImportador(prisma, importador, destino, log, logError);
  }
  try {
    await actualizarEstadoFuentes(prisma, { log });
  } catch (error) {
    logError("Falló la actualización del estado de fuentes.", error as Error);
  }
}

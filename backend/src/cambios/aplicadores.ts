import { PrismaClient } from "@prisma/client";
import { notificarVotacionNueva } from "../notificaciones/notificaciones.lib";
import { guardarActaHcdn, TIPO_CAMBIO_VOTACION_HCDN, type DatosActaHcdn } from "../legislatura/importar-votaciones.lib";
import {
  guardarActaSenado,
  TIPO_CAMBIO_VOTACION_SENADO,
  type DatosActaSenado,
} from "../legislatura/importar-votaciones-senado.lib";
import { upsertLegisladorVigente, type DatosLegisladorVigente } from "../legislatura/texto.util";
import { guardarLeyInfoleg, TIPO_CAMBIO_LEY, type DatosLeyInfoleg } from "../leyes/importar-leyes.lib";
import {
  guardarModificacionLey,
  TIPO_CAMBIO_MODIFICACION,
  type DatosModificacionLey,
} from "../leyes/importar-modificaciones-leyes.lib";
import {
  guardarVinculoLeySenado,
  TIPO_CAMBIO_VINCULO_SENADO,
  type DatosVinculoLeySenado,
} from "../leyes/vincular-leyes-senado.lib";

export const APLICADORES: Record<string, (prisma: PrismaClient, datos: unknown) => Promise<void>> = {
  [TIPO_CAMBIO_VOTACION_SENADO]: async (prisma, datos) => {
    await guardarActaSenado(prisma, datos as DatosActaSenado);
  },
  [TIPO_CAMBIO_VOTACION_HCDN]: async (prisma, datos) => {
    await guardarActaHcdn(prisma, datos as DatosActaHcdn);
  },
  "legislador.vigente": async (prisma, datos) => {
    await upsertLegisladorVigente(prisma, datos as DatosLegisladorVigente);
  },
  [TIPO_CAMBIO_LEY]: (prisma, datos) => guardarLeyInfoleg(prisma, datos as DatosLeyInfoleg),
  [TIPO_CAMBIO_MODIFICACION]: (prisma, datos) => guardarModificacionLey(prisma, datos as DatosModificacionLey),
  [TIPO_CAMBIO_VINCULO_SENADO]: (prisma, datos) => guardarVinculoLeySenado(prisma, datos as DatosVinculoLeySenado),
};

export const ETIQUETA_TIPO_CAMBIO: Record<string, string> = {
  [TIPO_CAMBIO_VOTACION_SENADO]: "Votación del Senado",
  [TIPO_CAMBIO_VOTACION_HCDN]: "Votación de Diputados",
  "legislador.vigente": "Legislador (nómina vigente)",
  [TIPO_CAMBIO_LEY]: "Norma de Infoleg",
  [TIPO_CAMBIO_MODIFICACION]: "Modificación entre normas",
  [TIPO_CAMBIO_VINCULO_SENADO]: "Vínculo ley ↔ Senado",
};

async function notificarPorActa(prisma: PrismaClient, camara: "SENADO" | "DIPUTADOS", actaId: string) {
  const votacion = await prisma.votacion.findUnique({
    where: { camara_actaIdOrigen: { camara, actaIdOrigen: actaId } },
    select: { id: true },
  });
  if (votacion) await notificarVotacionNueva(prisma, votacion.id);
}

export const DESPUES_DE_APROBAR: Record<string, (prisma: PrismaClient, datos: unknown) => Promise<void>> = {
  [TIPO_CAMBIO_VOTACION_SENADO]: (prisma, datos) =>
    notificarPorActa(prisma, "SENADO", (datos as DatosActaSenado).actaId),
  [TIPO_CAMBIO_VOTACION_HCDN]: (prisma, datos) =>
    notificarPorActa(prisma, "DIPUTADOS", String((datos as DatosActaHcdn).cabecera.acta_id)),
};

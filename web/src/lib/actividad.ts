import type { ItemActividadLegislativa } from "@civitas/shared";

export const ETIQUETA_ESTADO_ACTIVIDAD: Record<ItemActividadLegislativa["estado"], string> = {
  SANCIONADA: "Ley sancionada",
  MEDIA_SANCION_PENDIENTE_REVISORA: "Media sanción",
  VUELTA_A_ORIGEN_CON_MODIFICACIONES: "Volvió a origen con cambios",
  RECHAZADO_ESTE_ANIO: "Rechazado",
};

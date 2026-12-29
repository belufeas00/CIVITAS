export const TIPOS_RECLAMO = {
  QUEJA: "Queja",
  CORRECCION: "Corregir un dato",
  SUGERENCIA: "Sugerir un cambio",
} as const;
export type TipoReclamo = keyof typeof TIPOS_RECLAMO;

export interface ReclamoInput {
  tipo: TipoReclamo;
  asunto: string;
  mensaje: string;
}

export interface Reclamo extends ReclamoInput {
  id: string;
  creadoEn: string;
  respuesta: string | null;
  respondidoEn: string | null;
}

export interface ReclamoAdmin extends Reclamo {
  autor: string;
}

export interface TrayectoriaEntradaSeed {
  dni: number | null;
  nombreCompleto: string;
  orden: number;
  periodoTexto: string;
  fechaInicio: string | null;
  fechaFin: string | null;
  cargo: string;
  partido: string | null;
  comoLlego: string;
  nivelFuente: "A" | "B" | "C";
  fuenteDescripcion: string;
  fuenteUrl: string | null;
  nota: string | null;
}

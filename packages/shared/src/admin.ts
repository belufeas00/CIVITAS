import type { TipoActividadPolitica, TipoEleccion } from "./types";

export interface PartidoAdmin {
  nombre: string;
  siglas: string | null;
  colorHex: string | null;
  logoUrl: string | null;
  descripcion: string | null;
  bloques: string[];
}

export interface CandidatoAdmin {
  nombre: string;
  apellido: string;
  partidoId: string;
  biografia: string | null;
  fotoUrl: string | null;
  companeroFormula: string | null;
  companeroFormulaBiografia: string | null;
  elecciones: { eleccionId: string; cargoId: string; ganador: boolean }[];
}

export interface EleccionAdmin {
  nombre: string;
  pais: string;
  tipo: TipoEleccion;
  fecha: string;
  activa: boolean;
}

export interface CargoAdmin {
  nombre: string;
  activo: boolean;
}

export interface TemaAdmin {
  nombre: string;
  descripcion: string | null;
}

export interface PropuestaAdmin {
  titulo: string;
  partidoId: string;
  temaIds: string[];
  descripcion: string;
  fuente: string;
  archivada: boolean;
}

export interface PreguntaAdmin {
  texto: string;
  eleccionId: string;
  temaId: string;
  opciones: { id?: string; texto: string; valor: number }[];
  posiciones: { partidoId: string; valor: number }[];
}

export interface EventoAdmin {
  titulo: string;
  tipo: TipoActividadPolitica;
  fecha: string;
  hora: string | null;
  lugar: string | null;
  descripcion: string | null;
  eleccionId: string | null;
  participantes: { personaNombre: string; rol: string | null; candidatoId: string | null }[];
  nivelFuente: "A" | "B" | "C";
  fuenteDescripcion: string;
  fuenteUrl: string | null;
}

export interface NoticiaAdmin {
  titulo: string;
  resumen: string;
  texto: string;
  imagenUrl: string | null;
  fuente: string | null;
  fuenteUrl: string | null;
  fecha: string;
  hasta: string | null;
  publicada: boolean;
}

export interface DatosAdmin {
  noticias: NoticiaAdmin;
  partidos: PartidoAdmin;
  candidatos: CandidatoAdmin;
  elecciones: EleccionAdmin;
  cargos: CargoAdmin;
  temas: TemaAdmin;
  propuestas: PropuestaAdmin;
  preguntas: PreguntaAdmin;
  eventos: EventoAdmin;
}

export type RecursoAdmin = keyof DatosAdmin;
export type FilaAdmin<R extends RecursoAdmin> = DatosAdmin[R] & { id: string };

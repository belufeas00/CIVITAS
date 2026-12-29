export type RolNombre = "VOTANTE" | "ADMIN";

export interface UsuarioPerfil {
  id: string;
  firebaseUid: string;
  email: string;
  nombre: string;
  apellido: string | null;
  pais: string;
  anioNacimiento: number;
  zonaGeografica: string | null;
  rol: RolNombre;
  temasPrioritarios: string[];
  notifVotaciones: boolean;
  notifPropuestas: boolean;
  notifCalendario: boolean;
  createdAt: string;
}

export interface CompletarPerfilInput {
  nombre: string;
  apellido?: string;
  pais: string;
  anioNacimiento: number;
  zonaGeografica: string;
}

export interface ActualizarPerfilInput {
  nombre?: string;
  apellido?: string;
  zonaGeografica?: string;
  temasPrioritarios?: string[];
  notifVotaciones?: boolean;
  notifPropuestas?: boolean;
  notifCalendario?: boolean;
}

export type TipoEleccion = "PRESIDENCIAL" | "LEGISLATIVA" | "MUNICIPAL" | "PROVINCIAL" | "OTRA";

export interface Cargo {
  id: string;
  nombre: string;
}

export interface Eleccion {
  id: string;
  nombre: string;
  pais: string;
  anio: number;
  tipo: TipoEleccion;
  fecha: string;
  partidoGanador: PartidoPolitico | null;
  ganador: { presidente: string; vicepresidente: string; balotaje: boolean; alianza: string } | null;
  gobernaba: { presidente: string; partido: PartidoPolitico | null } | null;
  conPropuestas: boolean;
}

export interface PartidoPolitico {
  id: string;
  nombre: string;
  siglas: string | null;
  colorHex: string | null;
  logoUrl: string | null;
  descripcion: string | null;
}

export interface ResumenVotosLegislador {
  legislador: Legislador;
  conteoVotos: Record<VotoValor, number>;
}

export interface CandidaturaResumen {
  id: string;
  anio: number;
  cargo: string;
  distrito: string;
  subcategoria: string;
  posicion: number | null;
  agrupacion: string | null;
  nombreCompleto: string;
  legisladorId: string | null;
  candidatoId: string | null;
}

export interface PartidoConCandidaturas {
  agrupacionNombre: string;
  partido: PartidoPolitico | null;
  candidaturas: CandidaturaResumen[];
}

export interface CandidaturasPorEleccion {
  eleccionId: string;
  anio: number;
  partidos: PartidoConCandidaturas[];
}

export interface DistritoConAgrupaciones {
  distrito: string;
  agrupaciones: PartidoConCandidaturas[];
}

export interface CandidaturasPorDistrito {
  eleccionId: string;
  anio: number;
  distritos: DistritoConAgrupaciones[];
}

export interface ListaElectoralAnio {
  anio: number;
  tipo: TipoEleccion;
  fecha: string;
  candidaturas: CandidaturaResumen[];
  ganoPresidencia: boolean;
  esOficialismo: boolean;
}

export interface PartidoDetalle extends PartidoPolitico {
  candidatos: CandidatoEnEleccion[];
  legisladores: ResumenVotosLegislador[];
}

export interface Candidato {
  id: string;
  nombre: string;
  apellido: string;
  biografia: string | null;
  fotoUrl: string | null;
  companeroFormula: string | null;
  companeroFormulaBiografia: string | null;
  partido: PartidoPolitico;
  legisladorId: string | null;
}

export interface CandidatoEnEleccion extends Candidato {
  cargo: Cargo;
  eleccionId: string;
  esGanador: boolean;
}

export interface Tema {
  id: string;
  nombre: string;
  descripcion: string | null;
}

export interface PropuestaVersion {
  id: string;
  version: number;
  descripcion: string;
  fuente: string | null;
  fecha: string;
}

export interface Propuesta {
  id: string;
  titulo: string;
  descripcionResumida: string;
  partidoId: string;
  temas: Tema[];
  versiones: PropuestaVersion[];
}

export interface OpcionRespuesta {
  id: string;
  texto: string;
  valor: number;
}

export interface PreguntaAfinidad {
  id: string;
  texto: string;
  temaId: string;
  opciones: OpcionRespuesta[];
}

export interface IniciarTestInput {
  eleccionId: string;
}

export interface IniciarTestResult {
  testId: string;
  preguntas: PreguntaAfinidad[];
  respondidas: string[];
}

export interface ResponderPreguntaInput {
  testId: string;
  preguntaId: string;
  opcionId: string;
}

export interface AfinidadPartidoEnTema {
  candidato: Candidato;
  porcentaje: number;
}

export interface AfinidadPorTema {
  temaId: string;
  temaNombre: string;
  esPrioritario: boolean;
  ranking: AfinidadPartidoEnTema[];
}

export interface ResultadoTestAfinidad {
  testId: string;
  eleccionId: string;
  porTema: AfinidadPorTema[];
}

export interface ComparadorRequest {
  eleccionId: string;
  candidatoIds: string[];
  temaIds?: string[];
}

export interface ComparadorCelda {
  candidatoId: string;
  propuestas: Propuesta[];
}

export interface ComparadorTemaFila {
  tema: Tema;
  celdas: ComparadorCelda[];
}

export interface ComparadorResultado {
  candidatos: Candidato[];
  filas: ComparadorTemaFila[];
}

export type VotoValor = "AFIRMATIVO" | "NEGATIVO" | "ABSTENCION" | "AUSENTE";
export type Camara = "DIPUTADOS" | "SENADO";

export interface Legislador {
  id: string;
  camara: Camara;
  nombreCompleto: string;
  bloqueActual: string | null;
  partidoOAlianza: string | null;
  distrito: string | null;
  candidatoId: string | null;
}

export interface VotoEnVotacion {
  votacionId: string;
  camara: Camara;
  actaIdOrigen: string;
  fecha: string;
  titulo: string;
  resultado: string;
  voto: VotoValor;
  leyes: LeyReferencia[];
}

export interface LeyReferencia {
  id: string;
  numeroNorma: string;
  titulo: string;
  votacionConfirmada: boolean;
}

export interface PeriodoBloque {
  bloque: string;
  desde: string;
  hasta: string;
  votos: number;
}

export interface Candidatura {
  id: string;
  anio: number;
  cargo: string;
  camara: Camara | null;
  distrito: string;
  agrupacion: string;
  subcategoria: string;
  posicion: number | null;
}

export type NivelFuente = "A" | "B" | "C";

export interface TrayectoriaHito {
  id: string;
  orden: number;
  periodoTexto: string;
  fechaInicio: string | null;
  fechaFin: string | null;
  cargo: string;
  partido: string | null;
  comoLlego: string;
  nivelFuente: NivelFuente;
  fuenteDescripcion: string;
  fuenteUrl: string | null;
  nota: string | null;
}

export interface PersonaEncontrada {
  tipo: "legislador" | "candidato" | "persona" | "funcionario";
  id: string;
  nombre: string;
  detalle: string;
  conTrayectoria: boolean;
}

export interface BusquedaPersonas {
  personas: PersonaEncontrada[];
  total: number;
}

export interface PersonaDetalle {
  nombre: string;
  trayectoria: TrayectoriaHito[];
  candidaturas: Candidatura[];
  cargosPublicos: CargoPublico[];
}

export interface LegisladorDetalle {
  legislador: Legislador;
  esOficialismo: boolean;
  candidato: Candidato | null;
  trayectoria: TrayectoriaHito[];
  historial: VotoEnVotacion[];
  candidaturas: Candidatura[];
  historialBloques: PeriodoBloque[];
  resumenVotos: Record<VotoValor, number>;
  totalVotosEnLeyes: number;
  cargosPublicos: CargoPublico[];
  actividadesRecientes: ActividadPolitica[];
  pagina: number;
  porPagina: number;
  total: number;
}

export interface VotoDeLegisladorEnActa {
  legisladorId: string;
  nombreCompleto: string;
  bloqueAlVotar: string | null;
  distrito: string | null;
  voto: VotoValor;
}

export interface LeyResumen {
  id: string;
  numeroNorma: string;
  titulo: string;
  resumen: string | null;
  tituloResumido: string | null;
  tituloSumario: string | null;
  textoResumido: string | null;
  observaciones: string | null;
  textoOriginalUrl: string | null;
  textoActualizadoUrl: string | null;
  fechaSancion: string | null;
  votacionConfirmada: boolean;
}

export interface ComposicionAnual {
  fecha: string;
  integrantes: Pick<Legislador, "id" | "nombreCompleto" | "bloqueActual" | "distrito">[];
  votaciones: number;
  conteo: Record<VotoValor, number>;
}

export interface VotacionResumen {
  id: string;
  camara: Camara;
  actaIdOrigen: string;
  fecha: string;
  titulo: string;
  resultado: string;
}

export interface VotacionDetalle {
  id: string;
  camara: Camara;
  actaIdOrigen: string;
  fecha: string;
  hora: string | null;
  titulo: string;
  resultado: string;
  tipoMayoria: string | null;
  votosAfirmativos: number;
  votosNegativos: number;
  abstenciones: number;
  ausentes: number;
  leyesVinculadas: LeyResumen[];
  votos: VotoDeLegisladorEnActa[];
}

export interface Ley {
  id: string;
  tipoNorma: string;
  numeroNorma: string;
  titulo: string;
  resumen: string | null;
  organismoOrigen: string | null;
  fechaSancion: string | null;
  tituloResumido: string | null;
  tituloSumario: string | null;
}

export interface RelacionLey {
  otraLeyId: string | null;
  tipoNorma: string;
  numeroNorma: string;
  organismoOrigen: string | null;
  fechaBoletin: string | null;
  tituloResumido: string | null;
  tituloSumario: string | null;
}

export interface LeyDetalle extends Ley {
  claseNorma: string | null;
  numeroBoletin: number | null;
  fechaBoletin: string | null;
  paginaBoletin: number | null;
  textoResumido: string | null;
  observaciones: string | null;
  textoOriginalUrl: string | null;
  textoActualizadoUrl: string | null;
  modificadaPorCount: number;
  modificaACount: number;
  modificadaPor: RelacionLey[];
  modificaA: RelacionLey[];
  expedienteSenado: string | null;
  fechaSancionSenado: string | null;
  extractoSenado: string | null;
  votacionConfirmada: boolean;
  votacionSenado: VotacionDetalle | null;
}

export type EstadoTramiteProyecto =
  "MEDIA_SANCION_PENDIENTE_REVISORA" | "VUELTA_A_ORIGEN_CON_MODIFICACIONES" | "RECHAZADO_ESTE_ANIO" | "SANCIONADO";

export interface VotacionConteo {
  camara: Camara;
  actaIdOrigen: string;
  fecha: string;
  resultado: string;
  votosAfirmativos: number;
  votosNegativos: number;
  abstenciones: number;
  ausentes: number;
}

export interface ItemActividadLegislativa {
  tipo: "LEY" | "PROYECTO";
  id: string;
  fecha: string | null;
  titulo: string;
  resumen: string | null;
  descripcion: string | null;
  estado: "SANCIONADA" | Exclude<EstadoTramiteProyecto, "SANCIONADO">;
  numeroLey: string | null;
  expediente: string | null;
  votacion: VotacionConteo | null;
}

export interface ActividadLegislativaResultado {
  items: ItemActividadLegislativa[];
  catalogo: { numeroLey: string; fecha: string } | null;
  pagina: number;
  porPagina: number;
  total: number;
}

export interface EventoTramite {
  camara: Camara;
  fecha: string;
  resultado: string;
  comentario: string | null;
  nota: string | null;
}

export interface ProyectoLegislativoDetalle {
  id: string;
  expediente: string;
  camaraOrigen: Camara;
  tipo: string | null;
  titulo: string;
  extracto: string | null;
  estado: EstadoTramiteProyecto;
  ley: Ley | null;
  eventos: EventoTramite[];
}

export interface EstadoFuente {
  fuente: string;
  ultimaEjecucionEn: string;
  fechaDatoMasReciente: string | null;
  fechaPublicadaFuente: string | null;
  confiable: boolean;
  detalle: string | null;
}

export interface FavoritosIds {
  candidatoIds: string[];
  propuestaIds: string[];
  legisladorIds: string[];
}

export interface FavoritosCompletos {
  candidatos: Candidato[];
  propuestas: Propuesta[];
  legisladores: Legislador[];
}

export type EstadoCambio = "PENDIENTE" | "APROBADO" | "RECHAZADO" | "ERROR";

export interface CambioPendienteResumen {
  id: string;
  tipo: string;
  tipoEtiqueta: string;
  clave: string;
  fuente: string;
  resumen: string;
  estado: EstadoCambio;
  error: string | null;
  creadoEn: string;
  actualizadoEn: string;
  resueltoEn: string | null;
  resueltoPor: string | null;
}

export interface CambioPendienteDetalle extends CambioPendienteResumen {
  datos: unknown;
  antes: Record<string, unknown> | null;
}

export interface ListaCambiosResultado {
  cambios: CambioPendienteResumen[];
  pagina: number;
  porPagina: number;
  total: number;
}

export interface AlertaImportador {
  id: string;
  fuente: string;
  mensaje: string;
  detalle: string | null;
  creadoEn: string;
  vista: boolean;
}

export interface ImportadorInfo {
  id: string;
  nombre: string;
  frecuencia: "diaria" | "semanal";
  enEjecucion: boolean;
}

export interface PendientesPorGrupo {
  fuente: string;
  tipo: string;
  tipoEtiqueta: string;
  cantidad: number;
}

export interface ResumenAdmin {
  totalPendientes: number;
  totalErrores: number;
  alertasSinVer: number;
  reclamosSinResponder: number;
  pendientesPorGrupo: PendientesPorGrupo[];
  importadores: ImportadorInfo[];
  fuentes: EstadoFuente[];
}

export interface ResultadoLoteCambios {
  aprobados: number;
  rechazados: number;
  errores: number;
}

export interface AccionLoteCambios {
  accion: "aprobar" | "rechazar";
  ids?: string[];
  fuente?: string;
  tipo?: string;
}

export type TipoNotificacion =
  | "VOTACION_LEGISLADOR_FAVORITO"
  | "PROPUESTA_FAVORITA_ACTUALIZADA"
  | "CALENDARIO_ELECTORAL"
  | "RECLAMO_NUEVO"
  | "RECLAMO_RESPONDIDO";

export type EnlaceNotificacion =
  | { tipo: "votacion"; camara: Camara; actaId: string }
  | { tipo: "propuesta"; propuestaId: string; partidoId: string }
  | { tipo: "eleccion"; eleccionId: string }
  | { tipo: "reclamo"; paraAdmin: boolean };

export interface Notificacion {
  id: string;
  tipo: TipoNotificacion;
  titulo: string;
  cuerpo: string;
  enlace: EnlaceNotificacion | null;
  leida: boolean;
  creadaEn: string;
}

export interface ListaNotificacionesResultado {
  notificaciones: Notificacion[];
  noLeidas: number;
  pagina: number;
  porPagina: number;
  total: number;
}

export type PoderEstado = "EJECUTIVO" | "LEGISLATIVO" | "JUDICIAL" | "EXTRAPODER";
export type TipoOrganismo =
  | "PRESIDENCIA"
  | "JEFATURA_DE_GABINETE"
  | "MINISTERIO"
  | "SECRETARIA"
  | "SUBSECRETARIA"
  | "ORGANISMO_DESCENTRALIZADO"
  | "EMPRESA_ESTATAL"
  | "CAMARA_LEGISLATIVA"
  | "COMISION"
  | "TRIBUNAL"
  | "OTRO";

export interface FuenteDato {
  nivelFuente: NivelFuente;
  fuenteDescripcion: string;
  fuenteUrl: string | null;
}

export interface CargoPublico extends FuenteDato {
  id: string;
  organismoId: string;
  organismoNombre: string;
  cargo: string;
  personaNombre: string;
  legisladorId: string | null;
  desde: string | null;
  hasta: string | null;
  normaDesignacion: string | null;
}

export interface NodoOrganigrama {
  id: string;
  nombre: string;
  sigla: string | null;
  tipo: TipoOrganismo;
  poder: PoderEstado;
  titulares: { cargo: string; personaNombre: string; legisladorId: string | null }[];
  hijos: NodoOrganigrama[];
}

export interface OrganismoDetalle extends FuenteDato {
  id: string;
  nombre: string;
  sigla: string | null;
  tipo: TipoOrganismo;
  poder: PoderEstado;
  padre: { id: string; nombre: string } | null;
  hijos: { id: string; nombre: string; tipo: TipoOrganismo }[];
  vigenteDesde: string | null;
  vigenteHasta: string | null;
  normaCreacion: string | null;
  sitioWeb: string | null;
  cargos: CargoPublico[];
  actividadesRecientes: ActividadPolitica[];
}

export type TipoActividadPolitica =
  | "SESION_LEGISLATIVA"
  | "REUNION_COMISION"
  | "ACTO_DE_GOBIERNO"
  | "AGENDA_OFICIAL"
  | "CAMPANIA"
  | "DECLARACION_PUBLICA"
  | "AUDIENCIA_GESTION_INTERESES"
  | "DEBATE"
  | "OTRO";

export interface ActividadPolitica extends FuenteDato {
  id: string;
  fecha: string;
  conHora: boolean;
  tipo: TipoActividadPolitica;
  titulo: string;
  descripcion: string | null;
  lugar: string | null;
  organismo: { id: string; nombre: string } | null;
  eleccion: { id: string; nombre: string } | null;
  participantes: {
    personaNombre: string;
    legisladorId: string | null;
    candidatoId: string | null;
    rol: string | null;
  }[];
}

export interface ListaActividadesResultado {
  actividades: ActividadPolitica[];
  pagina: number;
  porPagina: number;
  total: number;
}

export function formatearFechaActividad(a: Pick<ActividadPolitica, "fecha" | "conHora">): string {
  const fecha = new Date(a.fecha);
  if (!a.conHora) return fecha.toLocaleDateString("es-AR", { timeZone: "UTC" });
  return `${fecha.toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    dateStyle: "short",
    timeStyle: "short",
    hour12: false,
  })} h`;
}

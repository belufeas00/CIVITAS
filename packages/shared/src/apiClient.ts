import type { EstadisticasAdmin, VisitaInput } from "./estadisticas";
import type { Portada } from "./portada";
import type { Reclamo, ReclamoAdmin, ReclamoInput } from "./reclamos";
import type { DatosAdmin, FilaAdmin, RecursoAdmin } from "./admin";
import type {
  ActividadPolitica,
  ActualizarPerfilInput,
  Camara,
  Candidato,
  CandidatoEnEleccion,
  CandidaturasPorDistrito,
  CandidaturasPorEleccion,
  CompletarPerfilInput,
  ComparadorRequest,
  ComparadorResultado,
  ComposicionAnual,
  BusquedaPersonas,
  PersonaDetalle,
  Eleccion,
  EstadoFuente,
  FavoritosCompletos,
  FavoritosIds,
  IniciarTestInput,
  IniciarTestResult,
  Legislador,
  LegisladorDetalle,
  LeyDetalle,
  ListaActividadesResultado,
  NodoOrganigrama,
  OrganismoDetalle,
  PoderEstado,
  TipoActividadPolitica,
  ListaNotificacionesResultado,
  AccionLoteCambios,
  AlertaImportador,
  CambioPendienteDetalle,
  EstadoCambio,
  ListaCambiosResultado,
  ResultadoLoteCambios,
  ResumenAdmin,
  ActividadLegislativaResultado,
  ProyectoLegislativoDetalle,
  ListaElectoralAnio,
  PartidoDetalle,
  PartidoPolitico,
  Propuesta,
  ResponderPreguntaInput,
  ResultadoTestAfinidad,
  Tema,
  UsuarioPerfil,
  VotacionDetalle,
  VotacionResumen,
} from "./types";

export interface CivitasApiClientOptions {
  baseUrl: string;
  getIdToken: () => Promise<string | null>;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class CivitasApiClient {
  constructor(private options: CivitasApiClientOptions) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = await this.options.getIdToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string>),
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${this.options.baseUrl}${path}`, {
      ...init,
      headers,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({ message: res.statusText }));
      throw new ApiError(res.status, Array.isArray(body.message) ? body.message.join(", ") : body.message);
    }
    if (res.status === 204) return undefined as T;
    return res.json() as Promise<T>;
  }

  completarPerfil(input: CompletarPerfilInput) {
    return this.request<UsuarioPerfil>("/api/v1/auth/perfil", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  obtenerPerfil() {
    return this.request<UsuarioPerfil>("/api/v1/usuarios/me");
  }

  actualizarPerfil(input: ActualizarPerfilInput) {
    return this.request<UsuarioPerfil>("/api/v1/usuarios/me", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  }

  listarElecciones(filtros?: { pais?: string; anio?: number; tipo?: string }) {
    const params = new URLSearchParams();
    if (filtros?.pais) params.set("pais", filtros.pais);
    if (filtros?.anio) params.set("anio", String(filtros.anio));
    if (filtros?.tipo) params.set("tipo", filtros.tipo);
    const qs = params.toString();
    return this.request<Eleccion[]>(`/api/v1/elecciones${qs ? `?${qs}` : ""}`);
  }

  obtenerEleccion(id: string) {
    return this.request<Eleccion>(`/api/v1/elecciones/${id}`);
  }

  listarCandidatosPorEleccion(eleccionId: string) {
    return this.request<CandidatoEnEleccion[]>(`/api/v1/elecciones/${eleccionId}/candidatos`);
  }

  obtenerCandidato(id: string) {
    return this.request<Candidato>(`/api/v1/candidatos/${id}`);
  }

  listarCandidaturasPorPartido(eleccionId: string) {
    return this.request<CandidaturasPorEleccion>(`/api/v1/elecciones/${eleccionId}/candidaturas-por-partido`);
  }

  listarCandidaturasPorDistrito(eleccionId: string) {
    return this.request<CandidaturasPorDistrito>(`/api/v1/elecciones/${eleccionId}/candidaturas-por-distrito`);
  }

  listarTemas() {
    return this.request<Tema[]>("/api/v1/temas");
  }

  listarPropuestas(filtros?: { partidoId?: string; temaId?: string }) {
    const params = new URLSearchParams();
    if (filtros?.partidoId) params.set("partidoId", filtros.partidoId);
    if (filtros?.temaId) params.set("temaId", filtros.temaId);
    const qs = params.toString();
    return this.request<Propuesta[]>(`/api/v1/propuestas${qs ? `?${qs}` : ""}`);
  }

  iniciarTestAfinidad(input: IniciarTestInput) {
    return this.request<IniciarTestResult>("/api/v1/afinidad/tests", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  responderPregunta(input: ResponderPreguntaInput) {
    return this.request<{ ok: true }>(`/api/v1/afinidad/tests/${input.testId}/respuestas`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  finalizarTestAfinidad(testId: string) {
    return this.request<ResultadoTestAfinidad>(`/api/v1/afinidad/tests/${testId}/finalizar`, {
      method: "POST",
    });
  }

  comparar(input: ComparadorRequest) {
    return this.request<ComparadorResultado>("/api/v1/comparador", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  buscarPersonas(query: string) {
    return this.request<BusquedaPersonas>(`/api/v1/personas?${new URLSearchParams({ query })}`);
  }

  obtenerPersona(id: string) {
    return this.request<PersonaDetalle>(`/api/v1/personas/${id}`);
  }

  listarLegisladores(filtros?: { camara?: Camara; bloque?: string; distrito?: string; vigente?: boolean }) {
    const params = new URLSearchParams();
    if (filtros?.camara) params.set("camara", filtros.camara);
    if (filtros?.bloque) params.set("bloque", filtros.bloque);
    if (filtros?.distrito) params.set("distrito", filtros.distrito);
    if (filtros?.vigente) params.set("vigente", "true");
    const qs = params.toString();
    return this.request<Legislador[]>(`/api/v1/legislatura/legisladores${qs ? `?${qs}` : ""}`);
  }

  obtenerLegislador(id: string, pagina = 1, porPagina = 20, soloLeyes = false) {
    return this.request<LegisladorDetalle>(
      `/api/v1/legislatura/legisladores/${id}?pagina=${pagina}&porPagina=${porPagina}${soloLeyes ? "&soloLeyes=true" : ""}`,
    );
  }

  listarVotaciones(filtros: { camara: Camara; anio?: number; conLey?: boolean }) {
    const params = new URLSearchParams({ camara: filtros.camara });
    if (filtros.anio) params.set("anio", String(filtros.anio));
    if (filtros.conLey !== undefined) params.set("conLey", String(filtros.conLey));
    return this.request<VotacionResumen[]>(`/api/v1/legislatura/votaciones?${params.toString()}`);
  }

  async obtenerComposicion(camara: Camara, anio: number) {
    const { composicion } = await this.request<{ composicion: ComposicionAnual | null }>(
      `/api/v1/legislatura/composicion/${camara}/${anio}`,
    );
    return composicion;
  }

  obtenerVotacion(camara: Camara, actaIdOrigen: string) {
    return this.request<VotacionDetalle>(`/api/v1/legislatura/votaciones/${camara}/${actaIdOrigen}`);
  }

  listarActividadLegislativa(filtros?: {
    tipo?: "LEY" | "PROYECTO";
    query?: string;
    anio?: number;
    pagina?: number;
    porPagina?: number;
  }) {
    const params = new URLSearchParams();
    if (filtros?.tipo) params.set("tipo", filtros.tipo);
    if (filtros?.query) params.set("query", filtros.query);
    if (filtros?.anio) params.set("anio", String(filtros.anio));
    if (filtros?.pagina) params.set("pagina", String(filtros.pagina));
    if (filtros?.porPagina) params.set("porPagina", String(filtros.porPagina));
    return this.request<ActividadLegislativaResultado>(`/api/v1/leyes/actividad?${params.toString()}`);
  }

  obtenerOrganigrama(poder?: PoderEstado) {
    return this.request<NodoOrganigrama[]>(`/api/v1/estado/organigrama${poder ? `?poder=${poder}` : ""}`);
  }

  obtenerOrganismo(id: string) {
    return this.request<OrganismoDetalle>(`/api/v1/estado/organismos/${id}`);
  }

  obtenerPortada() {
    return this.request<Portada>("/api/v1/portada");
  }

  listarActividades(filtros?: {
    tipo?: TipoActividadPolitica;
    legisladorId?: string;
    organismoId?: string;
    eleccionId?: string;
    candidatoId?: string;
    query?: string;
    desde?: string;
    hasta?: string;
    pagina?: number;
    porPagina?: number;
  }) {
    const params = new URLSearchParams();
    for (const [clave, valor] of Object.entries(filtros ?? {})) {
      if (valor !== undefined && valor !== "") params.set(clave, String(valor));
    }
    return this.request<ListaActividadesResultado>(`/api/v1/estado/actividades?${params.toString()}`);
  }

  contarActividadesPorDia(mes: string, filtros: { tipo?: TipoActividadPolitica; query?: string }) {
    const params = new URLSearchParams();
    if (filtros.tipo) params.set("tipo", filtros.tipo);
    if (filtros.query) params.set("query", filtros.query);
    return this.request<Record<string, number>>(`/api/v1/estado/actividades/por-dia/${mes}?${params.toString()}`);
  }

  obtenerActividad(id: string) {
    return this.request<ActividadPolitica>(`/api/v1/estado/actividades/${id}`);
  }

  marcarLegisladorFavorito(legisladorId: string) {
    return this.request<{ ok: true }>(`/api/v1/favoritos/legisladores/${legisladorId}`, { method: "POST" });
  }

  quitarLegisladorFavorito(legisladorId: string) {
    return this.request<{ ok: true }>(`/api/v1/favoritos/legisladores/${legisladorId}`, { method: "DELETE" });
  }

  enviarReclamo(datos: ReclamoInput) {
    return this.request<Reclamo>("/api/v1/reclamos", { method: "POST", body: JSON.stringify(datos) });
  }

  listarMisReclamos() {
    return this.request<Reclamo[]>("/api/v1/reclamos");
  }

  listarReclamosAdmin(respondidos: boolean) {
    return this.request<ReclamoAdmin[]>(`/api/v1/admin/reclamos?respondidos=${respondidos}`);
  }

  responderReclamo(id: string, respuesta: string) {
    return this.request<void>(`/api/v1/admin/reclamos/${id}/responder`, {
      method: "POST",
      body: JSON.stringify({ respuesta }),
    });
  }

  listarNotificaciones(pagina = 1, porPagina = 20) {
    return this.request<ListaNotificacionesResultado>(`/api/v1/notificaciones?pagina=${pagina}&porPagina=${porPagina}`);
  }

  contarNotificacionesNoLeidas() {
    return this.request<{ noLeidas: number }>("/api/v1/notificaciones/no-leidas");
  }

  marcarNotificacionLeida(id: string) {
    return this.request<void>(`/api/v1/notificaciones/${id}/leida`, { method: "POST" });
  }

  marcarTodasLasNotificacionesLeidas() {
    return this.request<void>("/api/v1/notificaciones/leidas", { method: "POST" });
  }

  registrarDispositivoPush(token: string, plataforma?: string) {
    return this.request<void>("/api/v1/notificaciones/dispositivos", {
      method: "POST",
      body: JSON.stringify({ token, plataforma }),
    });
  }

  darDeBajaDispositivoPush(token: string) {
    return this.request<void>("/api/v1/notificaciones/dispositivos/baja", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  }

  listarDatosAdmin<R extends RecursoAdmin>(recurso: R) {
    return this.request<FilaAdmin<R>[]>(`/api/v1/admin/datos/${recurso}`);
  }

  guardarDatoAdmin<R extends RecursoAdmin>(recurso: R, datos: DatosAdmin[R], id?: string) {
    return this.request<{ id: string }>(`/api/v1/admin/datos/${recurso}${id ? `/${id}` : ""}`, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(datos),
    });
  }

  eliminarDatoAdmin(recurso: RecursoAdmin, id: string) {
    return this.request<void>(`/api/v1/admin/datos/${recurso}/${id}`, { method: "DELETE" });
  }

  obtenerEstadisticasAdmin(filtros: { dias: number; eleccionId?: string }) {
    const params = new URLSearchParams({ dias: String(filtros.dias) });
    if (filtros.eleccionId) params.set("eleccionId", filtros.eleccionId);
    return this.request<EstadisticasAdmin>(`/api/v1/admin/estadisticas?${params}`);
  }

  async registrarVisita(visita: VisitaInput): Promise<void> {
    await fetch(`${this.options.baseUrl}/api/v1/visitas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(visita),
    });
  }

  obtenerResumenAdmin() {
    return this.request<ResumenAdmin>("/api/v1/admin/resumen");
  }

  listarCambios(filtros?: {
    estado?: EstadoCambio;
    fuente?: string;
    tipo?: string;
    pagina?: number;
    porPagina?: number;
  }) {
    const params = new URLSearchParams();
    if (filtros?.estado) params.set("estado", filtros.estado);
    if (filtros?.fuente) params.set("fuente", filtros.fuente);
    if (filtros?.tipo) params.set("tipo", filtros.tipo);
    if (filtros?.pagina) params.set("pagina", String(filtros.pagina));
    if (filtros?.porPagina) params.set("porPagina", String(filtros.porPagina));
    return this.request<ListaCambiosResultado>(`/api/v1/admin/cambios?${params.toString()}`);
  }

  obtenerCambio(id: string) {
    return this.request<CambioPendienteDetalle>(`/api/v1/admin/cambios/${id}`);
  }

  aprobarCambio(id: string) {
    return this.request<CambioPendienteDetalle>(`/api/v1/admin/cambios/${id}/aprobar`, { method: "POST" });
  }

  rechazarCambio(id: string) {
    return this.request<CambioPendienteDetalle>(`/api/v1/admin/cambios/${id}/rechazar`, { method: "POST" });
  }

  resolverCambiosEnLote(accion: AccionLoteCambios) {
    return this.request<ResultadoLoteCambios>("/api/v1/admin/cambios/lote", {
      method: "POST",
      body: JSON.stringify(accion),
    });
  }

  listarAlertas(soloSinVer = false) {
    return this.request<AlertaImportador[]>(`/api/v1/admin/alertas${soloSinVer ? "?soloSinVer=true" : ""}`);
  }

  marcarAlertaVista(id: string) {
    return this.request<void>(`/api/v1/admin/alertas/${id}/vista`, { method: "POST" });
  }

  marcarTodasLasAlertasVistas() {
    return this.request<void>("/api/v1/admin/alertas/vistas", { method: "POST" });
  }

  ejecutarImportador(id: string) {
    return this.request<{ iniciado: boolean }>(`/api/v1/admin/importadores/${id}/ejecutar`, { method: "POST" });
  }

  obtenerProyectoLegislativo(id: string) {
    return this.request<ProyectoLegislativoDetalle>(`/api/v1/leyes/proyectos/${id}`);
  }

  obtenerLey(id: string) {
    return this.request<LeyDetalle>(`/api/v1/leyes/${id}`);
  }

  listarEstadoFuentes() {
    return this.request<EstadoFuente[]>("/api/v1/fuentes");
  }

  listarPartidos() {
    return this.request<PartidoPolitico[]>("/api/v1/partidos");
  }

  obtenerPartido(id: string) {
    return this.request<PartidoDetalle>(`/api/v1/partidos/${id}`);
  }

  obtenerListaElectoralCompleta(id: string) {
    return this.request<ListaElectoralAnio[]>(`/api/v1/partidos/${id}/candidaturas-completas`);
  }

  obtenerFavoritosIds() {
    return this.request<FavoritosIds>("/api/v1/favoritos/ids");
  }

  obtenerFavoritos() {
    return this.request<FavoritosCompletos>("/api/v1/favoritos");
  }

  marcarFavoritoCandidato(candidatoId: string) {
    return this.request<{ ok: true }>(`/api/v1/favoritos/candidatos/${candidatoId}`, { method: "POST" });
  }

  quitarFavoritoCandidato(candidatoId: string) {
    return this.request<{ ok: true }>(`/api/v1/favoritos/candidatos/${candidatoId}`, { method: "DELETE" });
  }

  marcarFavoritoPropuesta(propuestaId: string) {
    return this.request<{ ok: true }>(`/api/v1/favoritos/propuestas/${propuestaId}`, { method: "POST" });
  }

  quitarFavoritoPropuesta(propuestaId: string) {
    return this.request<{ ok: true }>(`/api/v1/favoritos/propuestas/${propuestaId}`, { method: "DELETE" });
  }
}

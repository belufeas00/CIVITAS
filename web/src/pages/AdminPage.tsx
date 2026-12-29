import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { AccionLoteCambios, CambioPendienteResumen, EstadoCambio } from "@civitas/shared";
import { fechaSinHora, ApiError } from "@civitas/shared";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";
import { Estadisticas } from "./admin/Estadisticas";
import { GestionDatos, GestionNoticias } from "./admin/GestionDatos";
import { Mensajes } from "./admin/Mensajes";

type Pestania =
  "noticias" | "estadisticas" | "mensajes" | "pendientes" | "alertas" | "importadores" | "datos" | "historial";
const POR_PAGINA = 25;

const ETIQUETA_ESTADO: Record<EstadoCambio, string> = {
  PENDIENTE: "Pendiente",
  APROBADO: "Aprobado",
  RECHAZADO: "Rechazado",
  ERROR: "Error al aplicar",
};

function fecha(iso: string | null) {
  return iso ? new Date(iso).toLocaleString("es-AR") : "—";
}

function valor(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v)) return fechaSinHora(v);
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function DetalleCambio({ id, onClose }: { id: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { data: cambio } = useQuery({ queryKey: ["admin-cambio", id], queryFn: () => apiClient.obtenerCambio(id) });
  const resolver = useMutation({
    mutationFn: (accion: "aprobar" | "rechazar") =>
      accion === "aprobar" ? apiClient.aprobarCambio(id) : apiClient.rechazarCambio(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["admin-cambio", id] });
    },
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-contenido" onClick={(e) => e.stopPropagation()}>
        <button className="modal-cerrar" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>
        {!cambio ? (
          <p className="pagina-cargando">Cargando…</p>
        ) : (
          <>
            <span className={`badge-cambio badge-cambio--${cambio.estado.toLowerCase()}`}>
              {ETIQUETA_ESTADO[cambio.estado]}
            </span>{" "}
            <span className="texto-secundario">
              {cambio.tipoEtiqueta} · fuente {cambio.fuente}
            </span>
            <h2>{cambio.resumen}</h2>
            <p className="texto-secundario">
              Detectado: {fecha(cambio.creadoEn)} · Última detección: {fecha(cambio.actualizadoEn)}
              {cambio.resueltoEn && ` · Resuelto: ${fecha(cambio.resueltoEn)} por ${cambio.resueltoPor ?? "?"}`}
            </p>
            {cambio.error && <p className="texto-error">Error al aplicar: {cambio.error}</p>}
            {cambio.antes ? (
              <>
                <h3>Qué cambia</h3>
                <table className="tabla-diff">
                  <thead>
                    <tr>
                      <th>Campo</th>
                      <th>Hoy</th>
                      <th>Propuesto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.keys(cambio.antes).map((campo) => (
                      <tr key={campo}>
                        <td>{campo}</td>
                        <td className="tabla-diff__antes">{valor(cambio.antes![campo])}</td>
                        <td className="tabla-diff__despues">
                          {valor((cambio.datos as Record<string, unknown>)[campo])}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <p className="texto-secundario">Alta nueva: todavía no existe en la base.</p>
            )}
            <details style={{ marginTop: "1rem" }}>
              <summary>Datos completos que se aplicarían</summary>
              <pre className="bloque-json">{JSON.stringify(cambio.datos, null, 2)}</pre>
            </details>
            {(cambio.estado === "PENDIENTE" || cambio.estado === "ERROR") && (
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                <button
                  className="boton boton--primario"
                  disabled={resolver.isPending}
                  onClick={() => resolver.mutate("aprobar")}
                >
                  {cambio.estado === "ERROR" ? "Reintentar y aprobar" : "Aprobar y publicar"}
                </button>
                <button className="boton" disabled={resolver.isPending} onClick={() => resolver.mutate("rechazar")}>
                  Rechazar
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ListaCambios({ estado }: { estado?: EstadoCambio }) {
  const queryClient = useQueryClient();
  const [grupo, setGrupo] = useState<{ fuente: string; tipo: string } | null>(null);
  const [pagina, setPagina] = useState(1);
  const [seleccion, setSeleccion] = useState<Set<string>>(new Set());
  const [abierto, setAbierto] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const { data: resumen } = useQuery({
    queryKey: ["admin", "resumen"],
    queryFn: () => apiClient.obtenerResumenAdmin(),
  });
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "cambios", estado, grupo, pagina],
    queryFn: () =>
      apiClient.listarCambios({ estado, fuente: grupo?.fuente, tipo: grupo?.tipo, pagina, porPagina: POR_PAGINA }),
    placeholderData: (anterior) => anterior,
  });

  const lote = useMutation({
    mutationFn: (accion: AccionLoteCambios) => apiClient.resolverCambiosEnLote(accion),
    onSuccess: (r) => {
      setSeleccion(new Set());
      setAviso(`Aprobados: ${r.aprobados} · Rechazados: ${r.rechazados} · Con error: ${r.errores}`);
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  function alternar(id: string) {
    setSeleccion((actual) => {
      const nueva = new Set(actual);
      if (nueva.has(id)) nueva.delete(id);
      else nueva.add(id);
      return nueva;
    });
  }

  const totalPaginas = data ? Math.max(1, Math.ceil(data.total / POR_PAGINA)) : 1;
  const pendientes = estado === "PENDIENTE";

  return (
    <>
      {pendientes && resumen && resumen.pendientesPorGrupo.length > 0 && (
        <div className="filtros-tipo">
          <button
            type="button"
            className={`chip-filtro ${grupo === null ? "chip-filtro--activo" : ""}`}
            onClick={() => {
              setGrupo(null);
              setPagina(1);
            }}
          >
            Todos ({resumen.totalPendientes})
          </button>
          {resumen.pendientesPorGrupo.map((g) => (
            <button
              key={`${g.fuente}-${g.tipo}`}
              type="button"
              className={`chip-filtro ${grupo?.fuente === g.fuente && grupo.tipo === g.tipo ? "chip-filtro--activo" : ""}`}
              onClick={() => {
                setGrupo({ fuente: g.fuente, tipo: g.tipo });
                setPagina(1);
              }}
            >
              {g.tipoEtiqueta} · {g.fuente} ({g.cantidad})
            </button>
          ))}
        </div>
      )}

      {pendientes && data && data.total > 0 && (
        <div className="barra-acciones">
          {seleccion.size > 0 ? (
            <>
              <span>{seleccion.size} seleccionados</span>
              <button
                className="boton boton--primario"
                disabled={lote.isPending}
                onClick={() => lote.mutate({ accion: "aprobar", ids: [...seleccion] })}
              >
                Aprobar seleccionados
              </button>
              <button
                className="boton"
                disabled={lote.isPending}
                onClick={() => lote.mutate({ accion: "rechazar", ids: [...seleccion] })}
              >
                Rechazar seleccionados
              </button>
            </>
          ) : (
            <>
              <button
                className="boton boton--primario"
                disabled={lote.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      `¿Aprobar y publicar los ${data.total} cambios ${grupo ? "de este grupo" : "pendientes"}?`,
                    )
                  )
                    lote.mutate({ accion: "aprobar", fuente: grupo?.fuente, tipo: grupo?.tipo });
                }}
              >
                Aprobar todos ({data.total})
              </button>
              <button
                className="boton"
                disabled={lote.isPending}
                onClick={() => {
                  if (window.confirm(`¿Rechazar los ${data.total} cambios ${grupo ? "de este grupo" : "pendientes"}?`))
                    lote.mutate({ accion: "rechazar", fuente: grupo?.fuente, tipo: grupo?.tipo });
                }}
              >
                Rechazar todos
              </button>
            </>
          )}
          {lote.isPending && <span className="texto-secundario">Procesando…</span>}
        </div>
      )}
      {aviso && <p className="texto-ok">{aviso}</p>}

      {isLoading && <p className="pagina-cargando">Cargando…</p>}
      {data?.total === 0 && (
        <p className="texto-secundario">
          {pendientes ? "No hay cambios esperando aprobación." : "No hay cambios en este estado."}
        </p>
      )}

      <ul className="historial-votos">
        {data?.cambios.map((c: CambioPendienteResumen) => (
          <li key={c.id} className="fila-voto">
            {pendientes && (
              <input
                type="checkbox"
                aria-label="Seleccionar"
                checked={seleccion.has(c.id)}
                onChange={() => alternar(c.id)}
              />
            )}
            <span className={`badge-cambio badge-cambio--${c.estado.toLowerCase()}`}>{c.tipoEtiqueta}</span>
            <button className="fila-voto__contenido link-boton-fila" onClick={() => setAbierto(c.id)}>
              <strong>{c.resumen}</strong>
              <span className="texto-secundario">
                {c.fuente} · detectado {fecha(c.creadoEn)}
                {c.resueltoEn &&
                  ` · ${ETIQUETA_ESTADO[c.estado].toLowerCase()} ${fecha(c.resueltoEn)} por ${c.resueltoPor}`}
                {c.error && ` · ${c.error}`}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {totalPaginas > 1 && (
        <div className="paginacion">
          <button className="boton" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>
            ← Anterior
          </button>
          <span className="texto-secundario">
            Página {pagina} de {totalPaginas}
          </span>
          <button className="boton" disabled={pagina >= totalPaginas} onClick={() => setPagina((p) => p + 1)}>
            Siguiente →
          </button>
        </div>
      )}

      {abierto && <DetalleCambio id={abierto} onClose={() => setAbierto(null)} />}
    </>
  );
}

function Alertas() {
  const queryClient = useQueryClient();
  const { data: alertas } = useQuery({ queryKey: ["admin", "alertas"], queryFn: () => apiClient.listarAlertas() });
  const marcar = useMutation({
    mutationFn: (id?: string) => (id ? apiClient.marcarAlertaVista(id) : apiClient.marcarTodasLasAlertasVistas()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });

  if (!alertas) return <p className="pagina-cargando">Cargando…</p>;
  if (alertas.length === 0) return <p className="texto-secundario">Ningún importador falló.</p>;
  return (
    <>
      <button className="boton" onClick={() => marcar.mutate(undefined)} disabled={marcar.isPending}>
        Marcar todas como vistas
      </button>
      <ul className="historial-votos">
        {alertas.map((a) => (
          <li key={a.id} className={`fila-voto ${a.vista ? "fila-voto--atenuada" : ""}`}>
            <span className="badge-cambio badge-cambio--error">{a.fuente}</span>
            <span className="fila-voto__contenido">
              <strong>{a.mensaje}</strong>
              <span className="texto-secundario">{fecha(a.creadoEn)}</span>
              {a.detalle && (
                <details>
                  <summary>Detalle técnico</summary>
                  <pre className="bloque-json">{a.detalle}</pre>
                </details>
              )}
            </span>
            {!a.vista && (
              <button className="boton" onClick={() => marcar.mutate(a.id)}>
                Vista
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function Importadores() {
  const queryClient = useQueryClient();
  const { data: resumen } = useQuery({
    queryKey: ["admin", "resumen"],
    queryFn: () => apiClient.obtenerResumenAdmin(),
    refetchInterval: 5000,
  });
  const ejecutar = useMutation({
    mutationFn: (id: string) => apiClient.ejecutarImportador(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });

  if (!resumen) return <p className="pagina-cargando">Cargando…</p>;
  return (
    <>
      <p className="texto-secundario">
        Corren solos (diarios a las 3am, semanales los domingos 4am). "Ejecutar ahora" los corre en segundo plano y lo
        que encuentren queda en "Pendientes", igual que en la corrida automática.
      </p>
      <ul className="historial-votos">
        {resumen.importadores.map((i) => (
          <li key={i.id} className="fila-voto">
            <span className="fila-voto__contenido">
              <strong>{i.nombre}</strong>
              <span className="texto-secundario">
                {i.id} · {i.frecuencia}
              </span>
            </span>
            <button
              className="boton"
              disabled={i.enEjecucion || ejecutar.isPending}
              onClick={() => ejecutar.mutate(i.id)}
            >
              {i.enEjecucion ? "Ejecutando…" : "Ejecutar ahora"}
            </button>
          </li>
        ))}
      </ul>

      <h2>Estado de las fuentes</h2>
      <ul className="historial-votos">
        {resumen.fuentes.map((f) => (
          <li key={f.fuente} className="fila-voto">
            <span className="fila-voto__contenido">
              <strong>{f.fuente}</strong>
              <span className="texto-secundario">
                Última ejecución: {fecha(f.ultimaEjecucionEn)} · Dato más reciente: {fecha(f.fechaDatoMasReciente)}
                {f.detalle ? ` · ${f.detalle}` : ""}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function AdminPage() {
  const [params, setParams] = useSearchParams();
  const pestania = (params.get("ver") ?? "estadisticas") as Pestania;
  const setPestania = (ver: Pestania) => setParams({ ver }, { replace: true });
  const [estadoHistorial, setEstadoHistorial] = useState<EstadoCambio>("APROBADO");
  const { data: resumen, error } = useQuery({
    queryKey: ["admin", "resumen"],
    queryFn: () => apiClient.obtenerResumenAdmin(),
    retry: false,
    throwOnError: (e) => !(e instanceof ApiError && e.status === 403),
  });

  if (error instanceof ApiError && error.status === 403) {
    return <p className="texto-error">Esta sección es solo para administradores.</p>;
  }

  const pestanias: { valor: Pestania; label: string }[] = [
    { valor: "estadisticas", label: "Estadísticas" },
    {
      valor: "mensajes",
      label: `Mensajes${resumen?.reclamosSinResponder ? ` (${resumen.reclamosSinResponder})` : ""}`,
    },
    { valor: "noticias", label: "Noticias" },
    { valor: "pendientes", label: `Pendientes${resumen ? ` (${resumen.totalPendientes})` : ""}` },
    { valor: "alertas", label: `Alertas${resumen?.alertasSinVer ? ` (${resumen.alertasSinVer})` : ""}` },
    { valor: "importadores", label: "Importadores y fuentes" },
    { valor: "datos", label: "Datos" },
    { valor: "historial", label: `Historial${resumen?.totalErrores ? ` (${resumen.totalErrores} con error)` : ""}` },
  ];

  return (
    <div>
      <H1>Administración</H1>
      {!["estadisticas", "mensajes", "noticias"].includes(pestania) && (
        <p className="texto-secundario">
          Lo que detectan los importadores automáticos no se publica hasta que lo apruebes acá, salvo la agenda del
          Senado. Lo que se carga a mano se edita en &quot;Datos&quot;.
        </p>
      )}
      <div className="filtros-tipo">
        {pestanias.map((p) => (
          <button
            key={p.valor}
            type="button"
            className={`chip-filtro ${pestania === p.valor ? "chip-filtro--activo" : ""}`}
            onClick={() => setPestania(p.valor)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {pestania === "estadisticas" && <Estadisticas />}
      {pestania === "mensajes" && <Mensajes />}
      {pestania === "noticias" && (
        <>
          <p className="texto-secundario">
            Son las tarjetas de la sección Noticias del inicio, en la web y en la app. Se publican apenas las guardás.
          </p>
          <GestionNoticias />
        </>
      )}
      {pestania === "pendientes" && <ListaCambios estado="PENDIENTE" />}
      {pestania === "alertas" && <Alertas />}
      {pestania === "importadores" && <Importadores />}
      {pestania === "datos" && <GestionDatos />}
      {pestania === "historial" && (
        <>
          <div className="filtros">
            <label>
              Estado
              <select value={estadoHistorial} onChange={(e) => setEstadoHistorial(e.target.value as EstadoCambio)}>
                <option value="APROBADO">Aprobados</option>
                <option value="RECHAZADO">Rechazados</option>
                <option value="ERROR">Con error</option>
              </select>
            </label>
          </div>
          <ListaCambios key={estadoHistorial} estado={estadoHistorial} />
        </>
      )}
    </div>
  );
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { DatosAdmin, FilaAdmin, RecursoAdmin } from "@civitas/shared";
import { apiClient } from "../../lib/apiClient";
import { CamposDatos } from "./FormularioDatos";
import { type ConfigRecurso, RECURSOS, type Relacionados } from "./recursos";

type Datos = DatosAdmin[RecursoAdmin];
type Fila = FilaAdmin<RecursoAdmin>;

function useDatos<R extends RecursoAdmin>(recurso: R) {
  return useQuery({ queryKey: ["admin-datos", recurso], queryFn: () => apiClient.listarDatosAdmin(recurso) }).data;
}

function useRelacionados(): Relacionados | null {
  const partidos = useDatos("partidos");
  const elecciones = useDatos("elecciones");
  const cargos = useDatos("cargos");
  const temas = useDatos("temas");
  const candidatos = useDatos("candidatos");
  if (!partidos || !elecciones || !cargos || !temas || !candidatos) return null;
  return { partidos, elecciones, cargos, temas, candidatos };
}

function Formulario({
  recurso,
  fila,
  relacionados,
  alTerminar,
}: {
  recurso: RecursoAdmin;
  fila: Fila | null;
  relacionados: Relacionados;
  alTerminar: (aviso: string | null) => void;
}) {
  const config = RECURSOS[recurso];
  const queryClient = useQueryClient();
  const [datos, setDatos] = useState<Datos>(fila ?? config.vacio);
  const guardar = useMutation({
    mutationFn: () => apiClient.guardarDatoAdmin(recurso, datos, fila?.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      alTerminar("Guardado.");
    },
  });

  return (
    <form
      className="tarjeta formulario formulario-datos"
      onSubmit={(e) => {
        e.preventDefault();
        guardar.mutate();
      }}
    >
      <h2>{fila ? "Editar" : config.nuevo}</h2>
      <CamposDatos
        campos={config.campos}
        valores={datos as unknown as Record<string, unknown>}
        relacionados={relacionados}
        alCambiar={(v) => setDatos(v as unknown as Datos)}
      />
      {guardar.error && (
        <p className="texto-error" role="alert">
          {guardar.error.message}
        </p>
      )}
      <div className="acciones-eleccion">
        <button className="boton boton--primario" disabled={guardar.isPending}>
          {guardar.isPending ? "Guardando…" : "Guardar"}
        </button>
        <button type="button" className="boton" onClick={() => alTerminar(null)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

function SeccionDatos({ recurso, relacionados }: { recurso: RecursoAdmin; relacionados: Relacionados }) {
  const config = RECURSOS[recurso] as unknown as ConfigRecurso<RecursoAdmin>;
  const queryClient = useQueryClient();
  const filas = useDatos(recurso) as Fila[] | undefined;
  const [busqueda, setBusqueda] = useState("");
  const [enEdicion, setEnEdicion] = useState<Fila | "nuevo" | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const eliminar = useMutation({
    mutationFn: (id: string) => apiClient.eliminarDatoAdmin(recurso, id),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      setAviso("Eliminado.");
    },
  });

  if (enEdicion) {
    return (
      <Formulario
        recurso={recurso}
        fila={enEdicion === "nuevo" ? null : enEdicion}
        relacionados={relacionados}
        alTerminar={(mensaje) => {
          setAviso(mensaje);
          setEnEdicion(null);
        }}
      />
    );
  }

  const visibles = filas
    ?.map((fila) => ({
      fila,
      titulo: config.titulo(fila, relacionados),
      detalle: config.detalle?.(fila, relacionados) ?? "",
      marca: config.marca?.(fila),
    }))
    .filter((f) => `${f.titulo} ${f.detalle}`.toLowerCase().includes(busqueda.trim().toLowerCase()));

  function abrir(fila: Fila | "nuevo") {
    eliminar.reset();
    setAviso(null);
    setEnEdicion(fila);
  }

  return (
    <>
      <div className="filtros" style={{ alignItems: "flex-end" }}>
        <label>
          Buscar
          <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </label>
        <button className="boton boton--primario" onClick={() => abrir("nuevo")}>
          {config.nuevo}
        </button>
      </div>
      {aviso && (
        <p className="texto-ok" role="status">
          {aviso}
        </p>
      )}
      {eliminar.error && (
        <p className="texto-error" role="alert">
          {eliminar.error.message}
        </p>
      )}
      {!visibles && <p>Cargando…</p>}
      {visibles?.length === 0 && (
        <p className="texto-secundario">
          {busqueda ? "Nada coincide con la búsqueda." : "Todavía no hay nada cargado."}
        </p>
      )}
      <ul className="historial-votos">
        {visibles?.map(({ fila, titulo, detalle, marca }) => (
          <li key={fila.id} className="fila-voto">
            <span className="fila-voto__contenido" style={{ flex: 1 }}>
              <strong>{titulo}</strong>
              {detalle && <span className="texto-secundario">{detalle}</span>}
            </span>
            {marca && <span className="chip-voto">{marca}</span>}
            <button className="link-boton" aria-label={`Editar ${titulo}`} onClick={() => abrir(fila)}>
              Editar
            </button>
            <button
              className="link-boton texto-error"
              aria-label={`Eliminar ${titulo}`}
              disabled={eliminar.isPending}
              onClick={() => {
                setAviso(null);
                if (window.confirm(`¿Eliminar "${titulo}"? No se puede deshacer.`)) eliminar.mutate(fila.id);
              }}
            >
              Eliminar
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

const CURADOS = (Object.keys(RECURSOS) as RecursoAdmin[]).filter((r) => r !== "noticias");

export function GestionNoticias() {
  return (
    <SeccionDatos
      recurso="noticias"
      relacionados={{ partidos: [], elecciones: [], cargos: [], temas: [], candidatos: [] }}
    />
  );
}

export function GestionDatos() {
  const [recurso, setRecurso] = useState<RecursoAdmin>("partidos");
  const relacionados = useRelacionados();
  return (
    <>
      <div className="filtros-tipo">
        {CURADOS.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={r === recurso}
            className={`chip-filtro ${r === recurso ? "chip-filtro--activo" : ""}`}
            onClick={() => setRecurso(r)}
          >
            {RECURSOS[r].etiqueta}
          </button>
        ))}
      </div>
      {relacionados ? <SeccionDatos key={recurso} recurso={recurso} relacionados={relacionados} /> : <p>Cargando…</p>}
    </>
  );
}

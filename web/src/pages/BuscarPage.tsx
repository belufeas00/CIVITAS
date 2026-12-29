import { coincide, nombreLegible, palabrasBuscadas, type NodoOrganigrama } from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { H1 } from "../components/H1";
import { ListaActividades } from "../components/ListaActividades";
import { ResultadoLegislativo } from "../components/ResultadoLegislativo";
import { ResultadoPersona } from "../components/ResultadoPersona";
import { apiClient } from "../lib/apiClient";
import { SECCIONES } from "../lib/secciones";
import { useTextoEnUrl } from "../lib/useTextoEnUrl";

const POR_GRUPO = 5;

const aplanar = (nodos: NodoOrganigrama[]): NodoOrganigrama[] => nodos.flatMap((n) => [n, ...aplanar(n.hijos)]);

type Enlace = { a: string; titulo: string; detalle?: string | null };

function Grupo(props: { titulo: string; total: number; verTodo?: string; children: ReactNode }) {
  const { titulo, total, verTodo, children } = props;
  return (
    <section>
      <h2>
        {titulo} ({total.toLocaleString("es-AR")})
      </h2>
      {children}
      {verTodo && total > POR_GRUPO && (
        <p>
          <Link to={verTodo}>Ver todos los resultados →</Link>
        </p>
      )}
    </section>
  );
}

function Lista({ enlaces }: { enlaces: Enlace[] }) {
  return (
    <ul className="grilla-filas">
      {enlaces.map((e) => (
        <li key={e.a}>
          <Link to={e.a} className="fila-voto">
            <span className="fila-voto__contenido">
              <strong>{e.titulo}</strong>
              {e.detalle && <span className="texto-secundario">{e.detalle}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function BuscarPage() {
  const { texto, setTexto, buscado } = useTextoEnUrl("q");
  const palabras = palabrasBuscadas(buscado);
  const activa = buscado.length >= 2 && palabras.length > 0;
  const opciones = { enabled: activa, throwOnError: false } as const;

  const personas = useQuery({
    queryKey: ["personas", buscado],
    queryFn: () => apiClient.buscarPersonas(buscado),
    ...opciones,
    enabled: activa && buscado.length >= 3,
  });
  const leyes = useQuery({
    queryKey: ["buscar-leyes", buscado],
    queryFn: () => apiClient.listarActividadLegislativa({ query: buscado, porPagina: POR_GRUPO }),
    ...opciones,
  });
  const agenda = useQuery({
    queryKey: ["buscar-agenda", buscado],
    queryFn: () => apiClient.listarActividades({ query: buscado, porPagina: POR_GRUPO }),
    ...opciones,
  });
  const partidos = useQuery({ queryKey: ["partidos"], queryFn: () => apiClient.listarPartidos(), ...opciones });
  const temas = useQuery({ queryKey: ["temas"], queryFn: () => apiClient.listarTemas(), ...opciones });
  const elecciones = useQuery({ queryKey: ["elecciones"], queryFn: () => apiClient.listarElecciones(), ...opciones });
  const portada = useQuery({ queryKey: ["portada"], queryFn: () => apiClient.obtenerPortada(), ...opciones });
  const estado = useQuery({
    queryKey: ["organigrama", ""],
    queryFn: () => apiClient.obtenerOrganigrama(),
    ...opciones,
  });

  const consultas = [personas, leyes, agenda, partidos, temas, elecciones, portada, estado];
  const cargando = consultas.some((c) => c.isLoading);
  const algunaFallo = consultas.some((c) => c.isError);
  const filtrar = (enlaces: Enlace[]) => enlaces.filter((e) => coincide(`${e.titulo} ${e.detalle ?? ""}`, palabras));

  const guias = filtrar([
    ...(portada.data?.informate ?? []).map((f) => ({ a: `/guia/${f.id}`, titulo: f.titulo, detalle: f.resumen })),
    ...(portada.data?.novedades ?? []).map((n) => ({ a: `/guia/${n.id}`, titulo: n.titulo, detalle: n.etiqueta })),
    ...(portada.data?.noticias ?? []).map((n) => ({ a: `/guia/${n.id}`, titulo: n.titulo, detalle: n.resumen })),
    ...SECCIONES.flatMap((s) => s.enlaces.map((e) => ({ a: e.a, titulo: e.texto, detalle: s.titulo }))),
  ]).filter((e, i, todos) => todos.findIndex((x) => x.a === e.a) === i);
  const listas: { titulo: string; enlaces: Enlace[] }[] = [
    { titulo: "Guías y secciones", enlaces: guias },
    {
      titulo: "Partidos",
      enlaces: filtrar(
        (partidos.data ?? []).map((p) => ({ a: `/partidos/${p.id}`, titulo: p.nombre, detalle: p.siglas })),
      ),
    },
    {
      titulo: "Temas",
      enlaces: filtrar(
        (temas.data ?? []).map((t) => ({ a: `/temas?tema=${t.id}`, titulo: t.nombre, detalle: t.descripcion })),
      ),
    },
    {
      titulo: "Elecciones",
      enlaces: filtrar((elecciones.data ?? []).map((e) => ({ a: `/elecciones/${e.id}`, titulo: e.nombre }))),
    },
    {
      titulo: "Organismos del Estado",
      enlaces: filtrar(
        aplanar(estado.data ?? []).map((n) => ({
          a: `/estado/organismos/${n.id}`,
          titulo: n.sigla ? `${n.nombre} (${n.sigla})` : n.nombre,
          detalle: n.titulares.map((t) => `${t.cargo}: ${nombreLegible(t.personaNombre)}`).join(" · "),
        })),
      ),
    },
  ];
  const hayPersonas = !!personas.data?.total;
  const hayLeyes = !!leyes.data?.total;
  const hayAgenda = !!agenda.data?.total;
  const sinResultados =
    activa && !cargando && !hayPersonas && !hayLeyes && !hayAgenda && listas.every((l) => l.enlaces.length === 0);
  const q = encodeURIComponent(buscado);

  return (
    <div>
      <H1 titulo={buscado ? `Buscar: ${buscado}` : "Buscar"}>Buscar</H1>
      <div className="filtros buscador-politicos">
        <label>
          Personas, leyes, partidos, organismos o temas
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Por ejemplo, ley bases"
            autoComplete="off"
            autoFocus
          />
        </label>
      </div>
      <p aria-live="polite" className="texto-secundario">
        {activa && cargando && "Buscando…"}
        {sinResultados &&
          !algunaFallo &&
          `No encontramos nada con “${buscado}”. Probá con otra palabra o con menos letras.`}
        {activa && !cargando && algunaFallo && "Una parte de la búsqueda no respondió: puede faltar algún resultado."}
      </p>
      {activa && (
        <>
          {hayPersonas && (
            <Grupo titulo="Personas" total={personas.data!.total} verTodo={`/politicos?nombre=${q}`}>
              <ul className="grilla-filas">
                {personas.data!.personas.slice(0, POR_GRUPO).map((p) => (
                  <li key={`${p.tipo}-${p.id}-${p.nombre}`}>
                    <ResultadoPersona persona={p} marcarTrayectoria={false} />
                  </li>
                ))}
              </ul>
            </Grupo>
          )}
          {listas.map(
            (l) =>
              l.enlaces.length > 0 && (
                <Grupo key={l.titulo} titulo={l.titulo} total={l.enlaces.length}>
                  <Lista enlaces={l.enlaces.slice(0, POR_GRUPO)} />
                  {l.enlaces.length > POR_GRUPO && (
                    <details>
                      <summary>Ver {l.enlaces.length - POR_GRUPO} más</summary>
                      <Lista enlaces={l.enlaces.slice(POR_GRUPO)} />
                    </details>
                  )}
                </Grupo>
              ),
          )}
          {hayLeyes && (
            <Grupo titulo="Leyes y proyectos" total={leyes.data!.total} verTodo={`/legislativo?q=${q}`}>
              <ul className="historial-votos">
                {leyes.data!.items.map((i) => (
                  <li key={`${i.tipo}-${i.id}`}>
                    <ResultadoLegislativo item={i} />
                  </li>
                ))}
              </ul>
            </Grupo>
          )}
          {hayAgenda && (
            <Grupo titulo="Agenda" total={agenda.data!.total} verTodo={`/agenda?q=${q}`}>
              <ListaActividades actividades={agenda.data!.actividades} vacio="" />
            </Grupo>
          )}
        </>
      )}
    </div>
  );
}

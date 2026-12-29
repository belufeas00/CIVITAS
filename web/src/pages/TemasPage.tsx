import { armarComparados, propuestasDe, type Comparado, type Propuesta, type Tema } from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import type { CSSProperties, ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BotonFavorito } from "../components/BotonFavorito";
import { ChipPartido } from "../components/ChipPartido";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";

function Selector<T extends { id: string; nombre: string }>(props: {
  titulo: string;
  opciones: T[];
  elegidos: string[];
  cambiar: (ids: string[]) => void;
  color?: (opcion: T) => string | null;
  sinElegir?: string;
}) {
  const { titulo, opciones, elegidos, cambiar, color, sinElegir } = props;
  const alternar = (id: string) =>
    cambiar(elegidos.includes(id) ? elegidos.filter((x) => x !== id) : [...elegidos, id]);
  return (
    <fieldset className="selector-comparar">
      <legend>{titulo}</legend>
      <div className="filtros-tipo">
        {sinElegir && (
          <button
            type="button"
            aria-pressed={elegidos.length === 0}
            className={`chip-filtro ${elegidos.length === 0 ? "chip-filtro--activo" : ""}`}
            onClick={() => cambiar([])}
          >
            {sinElegir}
          </button>
        )}
        {opciones.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={elegidos.includes(o.id)}
            className={`chip-filtro ${elegidos.includes(o.id) ? "chip-filtro--activo" : ""}`}
            onClick={() => alternar(o.id)}
          >
            {color && (
              <span className="punto-partido" style={{ backgroundColor: color(o) ?? undefined }} aria-hidden="true" />
            )}
            {o.nombre}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Quien({ comparado }: { comparado: Comparado }) {
  const { nombre, partido, candidatoId } = comparado;
  return (
    <>
      <Link to={candidatoId ? `/candidatos/${candidatoId}` : `/partidos/${partido.id}`}>{nombre}</Link>{" "}
      {candidatoId && (
        <Link to={`/partidos/${partido.id}`} aria-label={partido.nombre}>
          <ChipPartido partido={partido} />
        </Link>
      )}
    </>
  );
}

function Tarjeta({ titulo, color, propuestas }: { titulo: ReactNode; color: string | null; propuestas: Propuesta[] }) {
  return (
    <article
      className="tarjeta tarjeta-comparada"
      style={{ "--partido": color ?? "var(--color-borde)" } as CSSProperties}
    >
      <h3>{titulo}</h3>
      {propuestas.length === 0 && <p className="texto-secundario">Sin propuestas cargadas.</p>}
      {propuestas.map((p) => (
        <div key={p.id}>
          <h4>
            {p.titulo}
            <BotonFavorito tipo="propuesta" id={p.id} />
          </h4>
          <p>{p.descripcionResumida}</p>
        </div>
      ))}
    </article>
  );
}

function conTema(params: URLSearchParams, id: string): string {
  const nuevos = new URLSearchParams(params);
  nuevos.set("tema", id);
  return nuevos.toString();
}

export function TemasPage() {
  const [params, setParams] = useSearchParams();
  const { data: temas } = useQuery({ queryKey: ["temas"], queryFn: () => apiClient.listarTemas() });
  const { data: partidos } = useQuery({ queryKey: ["partidos"], queryFn: () => apiClient.listarPartidos() });
  const { data: propuestas } = useQuery({ queryKey: ["propuestas"], queryFn: () => apiClient.listarPropuestas() });
  const { data: elecciones } = useQuery({ queryKey: ["elecciones"], queryFn: () => apiClient.listarElecciones() });
  const eleccion = elecciones
    ?.filter((e) => e.conPropuestas && e.tipo === "PRESIDENCIAL")
    .sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const { data: candidatos } = useQuery({
    queryKey: ["candidatos-eleccion", eleccion?.id],
    queryFn: () => apiClient.listarCandidatosPorEleccion(eleccion!.id),
    enabled: !!eleccion,
  });

  if (!temas || !partidos || !propuestas || !elecciones || (eleccion && !candidatos)) {
    return (
      <div>
        <H1>Temas</H1>
        <p>Cargando…</p>
      </div>
    );
  }

  const comparados = armarComparados(candidatos ?? [], partidos, propuestas);
  const leer = (clave: string, validos: { id: string }[]) =>
    (params.get(clave) ?? "").split(",").filter((id) => validos.some((v) => v.id === id));
  const cambiar = (clave: string, valor: string) =>
    setParams(
      (previos) => {
        const nuevos = new URLSearchParams(previos);
        if (valor) nuevos.set(clave, valor);
        else nuevos.delete(clave);
        return nuevos;
      },
      { replace: true, preventScrollReset: true },
    );
  const temaIds = leer("tema", temas);
  const comparadoIds = leer("candidatos", comparados);
  const porCandidato = params.get("ver") === "candidato";

  const elegidos = comparados.filter((c) => comparadoIds.length === 0 || comparadoIds.includes(c.id));
  const de = (c: Comparado, t: Tema) => propuestasDe(propuestas, c, t);
  const temasVisibles = temas.filter((t) => temaIds.includes(t.id));

  if (temasVisibles.length === 0) {
    return (
      <div>
        <H1>Temas</H1>
        <p className="texto-secundario">
          Elegí un tema para ver qué propuso cada candidato.
          {eleccion && ` Son las propuestas de la ${eleccion.nombre.toLowerCase()}.`}
        </p>
        <ul className="grilla-filas">
          {temas.map((t) => (
            <li key={t.id}>
              <Link to={`?${conTema(params, t.id)}`} className="fila-voto">
                <span className="fila-voto__contenido">
                  <strong>{t.nombre}</strong>
                  {t.descripcion && <span className="texto-secundario">{t.descripcion}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <H1>Temas</H1>
      <p className="texto-secundario">
        Sumá otros temas o elegí candidatos para comparar lo que propusieron.
        {eleccion && ` Son las propuestas de la ${eleccion.nombre.toLowerCase()}.`}
      </p>
      <Selector titulo="Temas" opciones={temas} elegidos={temaIds} cambiar={(ids) => cambiar("tema", ids.join(","))} />
      <Selector
        titulo="Candidatos"
        opciones={comparados}
        elegidos={comparadoIds}
        cambiar={(ids) => cambiar("candidatos", ids.join(","))}
        color={(c) => c.partido.colorHex}
        sinElegir="Todos"
      />
      <div className="ver-por" role="group" aria-label="Cómo agrupar la comparación">
        <button type="button" aria-pressed={!porCandidato} onClick={() => cambiar("ver", "")}>
          Por tema
        </button>
        <button type="button" aria-pressed={porCandidato} onClick={() => cambiar("ver", "candidato")}>
          Por candidato
        </button>
      </div>

      {!porCandidato &&
        temasVisibles.map((t) => (
          <section key={t.id} className="grupo-comparado">
            <h2>{t.nombre}</h2>
            {t.descripcion && <p className="texto-secundario">{t.descripcion}</p>}
            <div className="grilla-comparada">
              {elegidos.map((c) => (
                <Tarjeta key={c.id} titulo={<Quien comparado={c} />} color={c.partido.colorHex} propuestas={de(c, t)} />
              ))}
            </div>
          </section>
        ))}
      {porCandidato &&
        elegidos.map((c) => (
          <section key={c.id} className="grupo-comparado">
            <h2>
              <Quien comparado={c} />
            </h2>
            <div className="grilla-comparada">
              {temasVisibles.map((t) => (
                <Tarjeta key={t.id} titulo={t.nombre} color={c.partido.colorHex} propuestas={de(c, t)} />
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}

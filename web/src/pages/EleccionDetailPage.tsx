import {
  agruparPor,
  cabezasDeLista,
  CARGOS_LEGISLATIVOS,
  formulasPresidenciales,
  nombreDistrito,
  nombreLegible,
  resumenEleccion,
  tituloDesdeMayusculas,
  type CandidaturaResumen,
  type Eleccion,
  type FormulaPresidencial,
  type PartidoConCandidaturas,
} from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Eventos } from "../components/Eventos";
import { H1 } from "../components/H1";
import { Icono } from "../components/Icono";
import { apiClient } from "../lib/apiClient";

const color = (hex: string | null) => ({ "--partido": hex ?? "var(--color-borde)" }) as CSSProperties;

function destinoPersona(p: { legisladorId: string | null; candidatoId: string | null }) {
  if (p.legisladorId) return `/legislatura/legisladores/${p.legisladorId}`;
  return p.candidatoId ? `/candidatos/${p.candidatoId}` : null;
}

function Persona({ destino, children }: { destino: string | null; children: ReactNode }) {
  return destino ? <Link to={destino}>{children}</Link> : <>{children}</>;
}

function OtrasElecciones({ eleccion }: { eleccion: Eleccion }) {
  const { data } = useQuery({
    queryKey: ["elecciones"],
    queryFn: () => apiClient.listarElecciones(),
    throwOnError: false,
  });
  const ordenadas = [...(data ?? [])].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const i = ordenadas.findIndex((e) => e.id === eleccion.id);
  const anterior = ordenadas[i - 1];
  const siguiente = i >= 0 ? ordenadas[i + 1] : undefined;
  return (
    <nav className="otras-elecciones" aria-label="Otras elecciones">
      <Link to="/">Todas las elecciones</Link>
      <span>
        {anterior && (
          <Link to={`/elecciones/${anterior.id}`} aria-label={`Elección anterior, ${anterior.anio}`}>
            ← {anterior.anio}
          </Link>
        )}
        {siguiente && (
          <Link to={`/elecciones/${siguiente.id}`} aria-label={`Elección siguiente, ${siguiente.anio}`}>
            {siguiente.anio} →
          </Link>
        )}
      </span>
    </nav>
  );
}

function TarjetaFormula({
  f,
  anio,
  elegida,
  alternar,
}: {
  f: FormulaPresidencial;
  anio: number;
  elegida: boolean;
  alternar?: () => void;
}) {
  return (
    <li className={`tarjeta-formula ${f.gano ? "tarjeta-formula--gano" : ""}`} style={color(f.colorHex)}>
      <p className="tarjeta-formula__lista">
        {f.partidoId ? <Link to={`/partidos/${f.partidoId}?anio=${anio}`}>{f.agrupacion}</Link> : f.agrupacion}
        {f.gano && <span className="etiqueta-gano">Ganó</span>}
      </p>
      <h3>
        <Persona destino={destinoPersona(f)}>{f.presidente}</Persona>
      </h3>
      {f.vicepresidente && <p className="texto-secundario">Vice: {f.vicepresidente}</p>}
      {alternar && (
        <label className="elegir-comparar">
          <input type="checkbox" checked={elegida} onChange={alternar} />
          Comparar
        </label>
      )}
    </li>
  );
}

function Candidatos({ eleccion }: { eleccion: Eleccion }) {
  const navigate = useNavigate();
  const [elegidos, setElegidos] = useState<string[]>([]);
  const { data: candidatos } = useQuery({
    queryKey: ["candidatos-eleccion", eleccion.id],
    queryFn: () => apiClient.listarCandidatosPorEleccion(eleccion.id),
  });
  const { data: listas } = useQuery({
    queryKey: ["candidaturas-por-partido", eleccion.id],
    queryFn: () => apiClient.listarCandidaturasPorPartido(eleccion.id),
  });
  if (!candidatos || !listas) return <p>Cargando…</p>;
  const formulas = formulasPresidenciales(eleccion, listas, candidatos);
  if (formulas.length === 0) return <SinListas />;
  const presidencial = eleccion.tipo === "PRESIDENCIAL";
  const comparable = eleccion.conPropuestas && presidencial;
  const alternar = (id: string) =>
    setElegidos((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <>
      <h2>{presidencial ? `Compitieron ${formulas.length} fórmulas` : `Candidatos (${formulas.length})`}</h2>
      {comparable && (
        <p className="texto-secundario">Marcá dos o más para comparar lo que propusieron, tema por tema.</p>
      )}
      <ul className="grilla-formulas">
        {formulas.map((f) => (
          <TarjetaFormula
            key={f.candidatoId ?? f.presidente}
            f={f}
            anio={eleccion.anio}
            elegida={!!f.candidatoId && elegidos.includes(f.candidatoId)}
            alternar={f.candidatoId && comparable ? () => alternar(f.candidatoId!) : undefined}
          />
        ))}
      </ul>
      {elegidos.length > 0 && (
        <div className="barra-comparar" role="status">
          <span>{elegidos.length === 1 ? "1 elegido. Marcá al menos uno más." : `${elegidos.length} elegidos`}</span>
          <button
            type="button"
            className="boton boton--primario"
            disabled={elegidos.length < 2}
            onClick={() => navigate(`/elecciones/${eleccion.id}/comparador?candidatos=${elegidos.join(",")}`)}
          >
            Comparar propuestas
          </button>
        </div>
      )}
    </>
  );
}

function ListaCompleta({ candidaturas }: { candidaturas: CandidaturaResumen[] }) {
  return agruparPor(candidaturas, (c) => c.cargo).map(([cargo, personas]) => (
    <div key={cargo}>
      <h4>{CARGOS_LEGISLATIVOS[cargo] ?? tituloDesdeMayusculas(cargo)}</h4>
      {agruparPor(personas, (c) => (c.subcategoria.startsWith("SUPLENTE") ? "Suplentes" : "Titulares")).map(
        ([grupo, lista]) => (
          <div key={grupo}>
            <p className="texto-secundario">{grupo}</p>
            <ol className="lista-nombres">
              {lista.map((c) => (
                <li key={c.id}>
                  <Persona destino={destinoPersona(c)}>{nombreLegible(c.nombreCompleto)}</Persona>
                </li>
              ))}
            </ol>
          </div>
        ),
      )}
    </div>
  ));
}

function TarjetaLista({ grupo, anio }: { grupo: PartidoConCandidaturas; anio: number }) {
  const [abierta, setAbierta] = useState(false);
  const nombre = tituloDesdeMayusculas(grupo.candidaturas[0]?.agrupacion ?? grupo.agrupacionNombre);
  return (
    <li className="tarjeta-formula" style={color(grupo.partido?.colorHex ?? null)}>
      <h3>{grupo.partido ? <Link to={`/partidos/${grupo.partido.id}?anio=${anio}`}>{nombre}</Link> : nombre}</h3>
      <dl className="cabezas">
        {cabezasDeLista(grupo.candidaturas).map(({ cargo, persona }) => (
          <div key={cargo}>
            <dt>{cargo}</dt>
            <dd>
              <Persona destino={destinoPersona(persona)}>{nombreLegible(persona.nombreCompleto)}</Persona>
            </dd>
          </div>
        ))}
      </dl>
      <button type="button" className="link-boton" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
        {abierta ? "Ocultar la lista" : `Ver la lista completa (${grupo.candidaturas.length})`}
      </button>
      {abierta && <ListaCompleta candidaturas={grupo.candidaturas} />}
    </li>
  );
}

function Legislativa({ eleccion }: { eleccion: Eleccion }) {
  const [params, setParams] = useSearchParams();
  const { data } = useQuery({
    queryKey: ["candidaturas-por-distrito", eleccion.id],
    queryFn: () => apiClient.listarCandidaturasPorDistrito(eleccion.id),
  });
  if (!data) return <p>Cargando…</p>;
  if (data.distritos.length === 0) return <SinListas />;
  const distritos = data.distritos
    .map((d) => ({ ...d, nombre: nombreDistrito(d.distrito) }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
  const actual = distritos.find((d) => d.nombre === params.get("provincia")) ?? distritos[0];
  return (
    <>
      <h2>Listas por provincia</h2>
      <div className="por-provincia">
        <label className="por-provincia__select">
          Provincia
          <select value={actual.nombre} onChange={(e) => setParams({ provincia: e.target.value }, { replace: true })}>
            {distritos.map((d) => (
              <option key={d.nombre}>{d.nombre}</option>
            ))}
          </select>
        </label>
        <ul className="por-provincia__menu">
          {distritos.map((d) => (
            <li key={d.nombre}>
              <button
                type="button"
                aria-pressed={d === actual}
                onClick={() => setParams({ provincia: d.nombre }, { replace: true })}
              >
                {d.nombre}
              </button>
            </li>
          ))}
        </ul>
        <section>
          <h3 className="por-provincia__titulo">
            {actual.nombre} <span className="texto-secundario">{actual.agrupaciones.length} listas</span>
          </h3>
          <ul className="grilla-formulas" key={actual.nombre}>
            {actual.agrupaciones.map((g) => (
              <TarjetaLista key={g.agrupacionNombre} grupo={g} anio={eleccion.anio} />
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function SinListas() {
  return (
    <div className="vacio">
      <Icono nombre="partidos" tamano={32} />
      <p>
        <strong>No tenemos las listas de esta elección.</strong>
        <br />
        La Cámara Nacional Electoral publica las listas completas de legisladores recién desde 2017.
      </p>
    </div>
  );
}

export function EleccionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: eleccion } = useQuery({
    queryKey: ["eleccion", id],
    queryFn: () => apiClient.obtenerEleccion(id!),
    enabled: !!id,
  });
  if (!eleccion) return <p className="pagina-cargando">Cargando…</p>;
  const presidencial = eleccion.tipo === "PRESIDENCIAL";

  return (
    <div key={eleccion.id}>
      <OtrasElecciones eleccion={eleccion} />
      <header
        className="portada"
        style={color(eleccion.partidoGanador?.colorHex ?? eleccion.gobernaba?.partido?.colorHex ?? null)}
      >
        <H1>{eleccion.nombre}</H1>
        <p>{resumenEleccion(eleccion)}</p>
        {presidencial && eleccion.conPropuestas && (
          <>
            <Link to={`/elecciones/${eleccion.id}/afinidad`} className="boton boton--primario">
              Hacer el test de afinidad
            </Link>
            {new Date(eleccion.fecha) < new Date() && (
              <p className="texto-secundario">
                Esta elección ya pasó: el test usa las plataformas que presentaron los partidos ese año.
              </p>
            )}
          </>
        )}
      </header>
      <Eventos eleccionId={eleccion.id} />
      {eleccion.tipo === "LEGISLATIVA" && !eleccion.conPropuestas ? (
        <Legislativa eleccion={eleccion} />
      ) : (
        <Candidatos eleccion={eleccion} />
      )}
    </div>
  );
}

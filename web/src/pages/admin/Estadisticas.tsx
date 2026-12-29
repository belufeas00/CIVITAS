import { RANGOS_EDAD, type CuadroPorEdad, type EstadisticasAdmin, type ValorProtegido } from "@civitas/shared";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState, type CSSProperties, type ReactNode } from "react";
import { apiClient } from "../../lib/apiClient";

const PERIODOS = [7, 30, 90];
const numero = (n: number) => n.toLocaleString("es-AR", { maximumFractionDigits: 0 });
const porciento = (n: number) => `${numero(n)}%`;
const fechaCorta = (dia: string) =>
  new Date(`${dia}T00:00:00Z`).toLocaleDateString("es-AR", { day: "numeric", month: "short", timeZone: "UTC" });

function Celda({ valor, formato }: { valor: ValorProtegido; formato: (n: number) => string }) {
  return valor === null ? (
    <span className="est-oculto" title="Grupo con muy pocas personas: no se muestra">
      —
    </span>
  ) : (
    <>{formato(valor)}</>
  );
}

function TablaPorEdad({
  cuadro,
  concepto,
  formato = porciento,
  maximo = 100,
}: {
  cuadro: CuadroPorEdad;
  concepto: string;
  formato?: (n: number) => string;
  maximo?: number;
}) {
  return (
    <div className="est-tabla-marco" role="region" aria-label={`${concepto}, por edad`} tabIndex={0}>
      <table className="est-tabla">
        <thead>
          <tr>
            <th scope="col">{concepto}</th>
            <th scope="col">Todas las edades</th>
            {RANGOS_EDAD.map((r) => (
              <th key={r} scope="col" className="est-num">
                {r}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cuadro.filas.map((f) => (
            <tr key={f.nombre}>
              <th scope="row">{f.nombre}</th>
              <td>
                <span className="est-barra">
                  <span className="est-barra__pista" aria-hidden="true">
                    <span style={{ width: `${maximo ? ((f.total ?? 0) / maximo) * 100 : 0}%` }} />
                  </span>
                  <Celda valor={f.total} formato={formato} />
                </span>
              </td>
              {f.porRango.map((v, i) => (
                <td key={RANGOS_EDAD[i]} className="est-num">
                  <Celda valor={v} formato={formato} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Seccion({ titulo, bajada, children }: { titulo: string; bajada: string; children: ReactNode }) {
  return (
    <section className="est-seccion">
      <h2>{titulo}</h2>
      <p className="texto-secundario">{bajada}</p>
      {children}
    </section>
  );
}

const Vacio = ({ children }: { children: ReactNode }) => <p className="est-vacio">{children}</p>;

const claseOpcion = (valor: number) => `est-op est-op--${valor < 0 ? "n" : valor > 0 ? "p" : ""}${Math.abs(valor)}`;

function TablaProvincias({ provincias, minimo }: Pick<EstadisticasAdmin, "provincias" | "minimo">) {
  const { filas, ocultas } = provincias;
  if (filas.length === 0) return <Vacio>Todavía ninguna provincia llega a {minimo} personas registradas.</Vacio>;
  return (
    <>
      <div className="est-tabla-marco" role="region" aria-label="Personas por provincia" tabIndex={0}>
        <table className="est-tabla">
          <thead>
            <tr>
              <th scope="col">Provincia</th>
              <th scope="col">Personas registradas</th>
              <th scope="col" className="est-num">
                Terminaron el test
              </th>
              <th scope="col">Tema que más importa</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.nombre}>
                <th scope="row">{f.nombre}</th>
                <td>
                  <span className="est-barra">
                    <span className="est-barra__pista" aria-hidden="true">
                      <span style={{ width: `${(f.personas / filas[0].personas) * 100}%` }} />
                    </span>
                    {numero(f.personas)}
                  </span>
                </td>
                <td className="est-num">
                  <Celda valor={f.terminaronTest} formato={numero} />
                </td>
                <td>
                  {f.temaPrincipal
                    ? `${f.temaPrincipal.nombre} (${porciento(f.temaPrincipal.porcentaje)})`
                    : "Nadie eligió temas"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {ocultas > 0 && (
        <p className="texto-secundario">
          Hay {numero(ocultas)} personas más en provincias que no se muestran porque tienen muy poca gente.
        </p>
      )}
    </>
  );
}

type Comparacion = "edad" | "provincia";

function Pregunta({
  pregunta,
  comparar,
}: {
  pregunta: EstadisticasAdmin["test"]["preguntas"][number];
  comparar: Comparacion;
}) {
  const [todas, ...edades] = pregunta.grupos;
  const visibles = (
    comparar === "edad" ? [todas, ...edades] : [{ ...todas, grupo: "Todo el país" }, ...pregunta.gruposPorProvincia]
  ).filter((g) => g.personas !== null);
  return (
    <article className="tarjeta est-pregunta">
      <p className="texto-secundario">{pregunta.tema}</p>
      <h3>{pregunta.texto}</h3>
      {visibles.length === 0 && <Vacio>Todavía no la contestaron suficientes personas.</Vacio>}
      {visibles.map((g) => (
        <div key={g.grupo} className="est-reparto">
          <span className="est-reparto__grupo">
            {g.grupo} <small>{g.personas} personas</small>
          </span>
          <div
            className="est-reparto__barra"
            role="img"
            aria-label={pregunta.opciones.map((o, i) => `${o.texto}: ${porciento(g.porcentajes[i])}`).join(", ")}
          >
            {pregunta.opciones.map(
              (o, i) =>
                g.porcentajes[i] > 0 && (
                  <span
                    key={o.valor}
                    className={claseOpcion(o.valor)}
                    style={{ flexGrow: g.porcentajes[i] }}
                    data-detalle={`${porciento(g.porcentajes[i])} ${o.texto}`}
                  >
                    {g.porcentajes[i] >= 12 && porciento(g.porcentajes[i])}
                  </span>
                ),
            )}
          </div>
        </div>
      ))}
      {visibles.length > 0 && (
        <details>
          <summary>Ver en tabla</summary>
          <div className="est-tabla-marco">
            <table className="est-tabla est-tabla--chica">
              <thead>
                <tr>
                  <th scope="col">Respuesta</th>
                  {visibles.map((g) => (
                    <th key={g.grupo} scope="col" className="est-num">
                      {g.grupo}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pregunta.opciones.map((o, i) => (
                  <tr key={o.valor}>
                    <th scope="row">{o.texto}</th>
                    {visibles.map((g) => (
                      <td key={g.grupo} className="est-num">
                        {porciento(g.porcentajes[i])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </article>
  );
}

function Leyenda({ items }: { items: { clase: string; texto: string }[] }) {
  return (
    <ul className="est-leyenda">
      {items.map((i) => (
        <li key={i.texto}>
          <span className={i.clase} aria-hidden="true" />
          {i.texto}
        </li>
      ))}
    </ul>
  );
}

const SERIES = [
  { id: "web", texto: "Web" },
  { id: "app", texto: "App" },
] as const;

function VisitasPorDia({ dias }: { dias: EstadisticasAdmin["visitas"]["porDia"] }) {
  const [activo, setActivo] = useState<number | null>(null);
  const mayor = Math.max(...dias.map((d) => Math.max(d.web, d.app)));
  const paso = 10 ** Math.floor(Math.log10(Math.max(mayor, 1)));
  const tope = Math.max(
    2,
    [1, 2, 4, 6, 8, 10].map((m) => m * paso).find((t) => t >= mayor && t % 2 === 0) ?? mayor * 2,
  );
  const x = (i: number) => (dias.length > 1 ? (i / (dias.length - 1)) * 100 : 50);
  const y = (v: number) => 100 - (v / tope) * 100;
  const mover = (i: number) => setActivo(Math.min(dias.length - 1, Math.max(0, i)));
  const dia = activo === null ? null : dias[activo];

  return (
    <>
      <Leyenda items={SERIES.map((s) => ({ clase: `est-linea est-linea--${s.id}`, texto: s.texto }))} />
      <div className="est-grafico">
        <div className="est-grafico__eje" aria-hidden="true">
          {[tope, tope / 2, 0].map((t) => (
            <span key={t}>{numero(t)}</span>
          ))}
        </div>
        <div
          className="est-grafico__area"
          tabIndex={0}
          role="img"
          aria-label="Páginas vistas por día en la web y en la app. Los valores están en la tabla de abajo."
          onPointerMove={(e) => {
            const { left, width } = e.currentTarget.getBoundingClientRect();
            mover(Math.round(((e.clientX - left) / width) * (dias.length - 1)));
          }}
          onPointerLeave={() => setActivo(null)}
          onBlur={() => setActivo(null)}
          onKeyDown={(e) => {
            const cambio = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (cambio) mover((activo ?? dias.length - 1) + cambio);
          }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((n) => (
              <line key={n} x1="0" x2="100" y1={n} y2={n} className="est-grilla" />
            ))}
            {SERIES.map((s) => (
              <polyline
                key={s.id}
                className={`est-trazo est-trazo--${s.id}`}
                points={dias.map((d, i) => `${x(i)},${y(d[s.id])}`).join(" ")}
              />
            ))}
          </svg>
          {dia && activo !== null && (
            <>
              <span className="est-cursor" style={{ left: `${x(activo)}%` }} />
              {SERIES.map((s) => (
                <span
                  key={s.id}
                  className={`est-punto est-punto--${s.id}`}
                  style={{ left: `${x(activo)}%`, top: `${y(dia[s.id])}%` }}
                />
              ))}
              <div
                className="est-globo"
                role="status"
                style={{ left: `${x(activo)}%`, "--corrimiento": `-${x(activo)}%` } as CSSProperties}
              >
                <span>{fechaCorta(dia.dia)}</span>
                {SERIES.map((s) => (
                  <span key={s.id}>
                    <span className={`est-linea est-linea--${s.id}`} /> <strong>{numero(dia[s.id])}</strong> {s.texto}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="est-grafico__dias" aria-hidden="true">
          <span>{fechaCorta(dias[0].dia)}</span>
          <span>{fechaCorta(dias[dias.length - 1].dia)}</span>
        </div>
      </div>
      <details>
        <summary>Ver en tabla</summary>
        <div className="est-tabla-marco est-tabla-marco--alta">
          <table className="est-tabla est-tabla--chica">
            <thead>
              <tr>
                <th scope="col">Día</th>
                <th scope="col" className="est-num">
                  Web
                </th>
                <th scope="col" className="est-num">
                  App
                </th>
              </tr>
            </thead>
            <tbody>
              {[...dias].reverse().map((d) => (
                <tr key={d.dia}>
                  <th scope="row">{fechaCorta(d.dia)}</th>
                  <td className="est-num">{numero(d.web)}</td>
                  <td className="est-num">{numero(d.app)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

export function Estadisticas() {
  const [dias, setDias] = useState(30);
  const [comparar, setComparar] = useState<Comparacion>("edad");
  const [eleccionId, setEleccionId] = useState<string>();
  const { data, isPlaceholderData } = useQuery({
    queryKey: ["admin", "estadisticas", dias, eleccionId],
    queryFn: () => apiClient.obtenerEstadisticasAdmin({ dias, eleccionId }),
    placeholderData: keepPreviousData,
  });
  if (!data) return <p className="pagina-cargando">Cargando…</p>;

  const { personas, test, visitas, favoritos, minimo } = data;
  const vistas = visitas.porDia.reduce((a, d) => ({ web: a.web + d.web, app: a.app + d.app }), { web: 0, app: 0 });
  const enPeriodo = `en los últimos ${data.dias} días`;
  const cifras: { nombre: string; valor: number; detalle: string }[] = [
    { nombre: "Personas registradas", valor: personas.registradas, detalle: `${numero(personas.nuevas)} ${enPeriodo}` },
    {
      nombre: "Terminaron el test",
      valor: personas.terminaronTest,
      detalle: `${numero(personas.conTestSinTerminar)} lo empezaron y no lo terminaron`,
    },
    { nombre: "Siguen a alguien o algo", valor: personas.siguenAlgo, detalle: "candidatos, propuestas o legisladores" },
    { nombre: "Páginas vistas en la web", valor: vistas.web, detalle: enPeriodo },
    { nombre: "Páginas vistas en la app", valor: vistas.app, detalle: enPeriodo },
  ];
  const cuadrosFavoritos = [
    { titulo: "Candidato", cuadro: favoritos.candidatos },
    { titulo: "Propuesta", cuadro: favoritos.propuestas },
    { titulo: "Legislador", cuadro: favoritos.legisladores },
  ].filter((c) => c.cuadro.filas.length > 0);

  return (
    <div className="est" aria-busy={isPlaceholderData}>
      <div className="filtros">
        <label>
          Período de visitas y registros
          <select value={dias} onChange={(e) => setDias(Number(e.target.value))}>
            {PERIODOS.map((p) => (
              <option key={p} value={p}>
                Últimos {p} días
              </option>
            ))}
          </select>
        </label>
        {test.elecciones.length > 1 && (
          <label>
            Test de afinidad de
            <select value={test.eleccionId ?? ""} onChange={(e) => setEleccionId(e.target.value)}>
              {test.elecciones.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p className="est-aviso">
        Datos anónimos: se muestran solo grupos de {minimo} personas o más. Un guion (—) indica que ese grupo se oculta
        para que nadie pueda ser identificado.
      </p>

      <dl className="est-cifras">
        {cifras.map((c) => (
          <div key={c.nombre} className="tarjeta">
            <dt>{c.nombre}</dt>
            <dd>
              <strong>{numero(c.valor)}</strong>
              <span>{c.detalle}</span>
            </dd>
          </div>
        ))}
      </dl>

      <Seccion titulo="Quiénes usan CIVITAS" bajada="Personas registradas, según el año de nacimiento de su perfil.">
        <TablaPorEdad
          cuadro={data.registradasPorEdad}
          concepto="Personas"
          formato={numero}
          maximo={personas.registradas}
        />
      </Seccion>

      <Seccion titulo="De qué provincias son" bajada="Personas registradas, según la provincia de su perfil.">
        <TablaProvincias provincias={data.provincias} minimo={minimo} />
      </Seccion>

      <Seccion
        titulo="Qué contesta la gente"
        bajada={`Respuestas al test de afinidad${test.elecciones.length ? ` (${test.elecciones.find((e) => e.id === test.eleccionId)?.nombre})` : ""}. Si alguien lo hizo varias veces, cuenta solo la última.`}
      >
        {test.personas < minimo ? (
          <Vacio>
            {test.personas === 1 ? "Lo terminó 1 persona" : `Lo terminaron ${numero(test.personas)} personas`}. Los
            resultados aparecen a partir de {minimo}.
          </Vacio>
        ) : (
          <>
            <div className="filtros-tipo" role="group" aria-label="Comparar las respuestas por">
              {(["edad", "provincia"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={comparar === c}
                  className={`chip-filtro ${comparar === c ? "chip-filtro--activo" : ""}`}
                  onClick={() => setComparar(c)}
                >
                  Por {c}
                </button>
              ))}
            </div>
            {comparar === "provincia" && test.preguntas.every((p) => p.gruposPorProvincia.length === 0) && (
              <Vacio>Todavía ninguna provincia llega a {minimo} personas con el test terminado.</Vacio>
            )}
            <Leyenda
              items={(test.preguntas[0]?.opciones ?? []).map((o) => ({ clase: claseOpcion(o.valor), texto: o.texto }))}
            />
            <div className="est-preguntas">
              {test.preguntas.map((p) => (
                <Pregunta key={p.id} pregunta={p} comparar={comparar} />
              ))}
            </div>
          </>
        )}
      </Seccion>

      {test.personas >= minimo && (
        <Seccion
          titulo="Con qué partidos coincide"
          bajada="Coincidencia promedio con cada partido, tema por tema. No es intención de voto."
        >
          {test.afinidad.map((a) => (
            <TablaPorEdad key={a.tema} cuadro={a.cuadro} concepto={a.tema} />
          ))}
        </Seccion>
      )}

      <Seccion titulo="Temas que más importan" bajada="Porcentaje de personas que marcó cada tema como prioritario.">
        <TablaPorEdad cuadro={data.temasPrioritarios} concepto="Tema" />
      </Seccion>

      <Seccion
        titulo="Qué sigue la gente"
        bajada="Los 10 favoritos más elegidos de cada tipo, en porcentaje de personas."
      >
        {cuadrosFavoritos.length === 0 && <Vacio>Todavía nadie guardó favoritos.</Vacio>}
        {cuadrosFavoritos.map((c) => (
          <TablaPorEdad key={c.titulo} cuadro={c.cuadro} concepto={c.titulo} />
        ))}
      </Seccion>

      <Seccion
        titulo="Cómo se usan la web y la app"
        bajada="Páginas vistas. Se cuentan sin cookies y sin guardar quién las vio."
      >
        {vistas.web + vistas.app === 0 ? (
          <Vacio>Todavía no hay visitas {enPeriodo}.</Vacio>
        ) : (
          <>
            <div className="tarjeta">
              <h3>Por día</h3>
              <VisitasPorDia dias={visitas.porDia} />
            </div>
            <div className="tarjeta">
              <h3>Por sección</h3>
              <Leyenda items={SERIES.map((s) => ({ clase: `est-cuadro est-cuadro--${s.id}`, texto: s.texto }))} />
              <ul className="est-secciones">
                {visitas.porSeccion.map((s) => {
                  const mayor = Math.max(...visitas.porSeccion.map((o) => Math.max(o.web, o.app)));
                  return (
                    <li key={s.seccion}>
                      <span>{s.seccion}</span>
                      <div>
                        {SERIES.map(({ id, texto }) => (
                          <span key={id} className="est-barra">
                            <span
                              className={`est-cuadro--${id}`}
                              style={{ width: `calc((100% - 4rem) * ${s[id] / mayor})` }}
                            />
                            <span className="visualmente-oculto">{texto}: </span>
                            {numero(s[id])}
                          </span>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <TablaPorEdad
              cuadro={visitas.porEdad}
              concepto="Páginas vistas, web y app"
              formato={numero}
              maximo={visitas.porEdad.filas[0]?.total ?? 0}
            />
            <p className="texto-secundario">Las columnas por edad cuentan solo a quienes navegan con su cuenta.</p>
          </>
        )}
      </Seccion>
    </div>
  );
}

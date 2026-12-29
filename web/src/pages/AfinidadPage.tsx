import {
  AVISO_ESTADISTICAS,
  AVISO_TEST_RETOMADO,
  AVISO_TEST_SIN_PREGUNTAS,
  mensajeErrorTest,
  preguntaInicial,
  type IniciarTestResult,
  type ResultadoTestAfinidad,
} from "@civitas/shared";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChipPartido } from "../components/ChipPartido";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";

type Fase = "cargando" | "en-progreso" | "finalizando" | "resultados" | "error";

export function AfinidadPage() {
  const { id: eleccionId } = useParams<{ id: string }>();
  const [fase, setFase] = useState<Fase>("cargando");
  const [test, setTest] = useState<IniciarTestResult | null>(null);
  const [indice, setIndice] = useState(0);
  const [retomadoEn, setRetomadoEn] = useState<number | null>(null);
  const [opcionElegida, setOpcionElegida] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoTestAfinidad | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!eleccionId) return;
    apiClient
      .iniciarTestAfinidad({ eleccionId })
      .then((r) => {
        const inicio = preguntaInicial(r);
        setTest(r);
        setIndice(inicio);
        setRetomadoEn(inicio > 0 ? inicio : null);
        setError(r.preguntas.length > 0 ? null : AVISO_TEST_SIN_PREGUNTAS);
        setFase(r.preguntas.length > 0 ? "en-progreso" : "error");
      })
      .catch((e) => {
        setError(mensajeErrorTest(e));
        setFase("error");
      });
  }, [eleccionId]);

  async function onSiguiente() {
    if (!test || !opcionElegida) return;
    const pregunta = test.preguntas[indice];
    setError(null);
    try {
      await apiClient.responderPregunta({ testId: test.testId, preguntaId: pregunta.id, opcionId: opcionElegida });
    } catch {
      setError("No pudimos guardar tu respuesta, intentá de nuevo.");
      return;
    }
    setOpcionElegida(null);
    if (indice + 1 < test.preguntas.length) {
      setIndice(indice + 1);
    } else {
      setFase("finalizando");
      try {
        const res = await apiClient.finalizarTestAfinidad(test.testId);
        setResultado(res);
        setFase("resultados");
      } catch {
        setError("No pudimos calcular tu resultado.");
        setFase("error");
      }
    }
  }

  if (fase === "cargando") return <p>Preparando el test de afinidad…</p>;
  if (fase === "error") return <p className="texto-error">{error}</p>;

  if (fase === "resultados" && resultado) {
    return (
      <div>
        <H1>Resultados de tu test de afinidad</H1>
        <p className="texto-secundario">
          Podés coincidir con uno en educación y con otro en economía: por eso el resultado va tema por tema. Los que
          tienen ★ son los que elegiste como prioritarios en tu <Link to="/perfil">perfil</Link>.
        </p>
        <div className="resultado-afinidad-por-tema">
          {resultado.porTema.map((tema) => (
            <section key={tema.temaId} className="tarjeta tarjeta-tema-afinidad">
              <h2>
                {tema.temaNombre}
                {tema.esPrioritario && <span title="Marcado como prioritario en tu perfil"> ★</span>}
              </h2>
              <ol className="ranking-partidos-tema">
                {tema.ranking.map((entrada) => (
                  <li key={entrada.candidato.partido.id} className="fila-partido-tema">
                    <ChipPartido partido={entrada.candidato.partido} />
                    <span className="fila-partido-tema__nombre">
                      {entrada.candidato.nombre} {entrada.candidato.apellido}
                    </span>
                    <div className="barra-fondo">
                      <div className="barra-relleno" style={{ width: `${entrada.porcentaje}%` }} />
                    </div>
                    <span className="fila-partido-tema__porcentaje">{entrada.porcentaje.toFixed(0)}%</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (fase === "finalizando") return <p>Calculando tu afinidad con cada candidato…</p>;

  if (!test) return null;
  const pregunta = test.preguntas[indice];

  return (
    <div className="tarjeta tarjeta--angosta">
      <p className="texto-secundario">
        Pregunta {indice + 1} de {test.preguntas.length}
      </p>
      {indice === retomadoEn && <p className="texto-secundario">{AVISO_TEST_RETOMADO}</p>}
      <progress className="progreso" value={indice + 1} max={test.preguntas.length} aria-hidden="true" />
      <h2>{pregunta.texto}</h2>
      <div className="opciones-afinidad">
        {pregunta.opciones.map((o) => (
          <label key={o.id} className={`opcion-afinidad ${opcionElegida === o.id ? "opcion-afinidad--activa" : ""}`}>
            <input
              type="radio"
              name={pregunta.id}
              checked={opcionElegida === o.id}
              onChange={() => setOpcionElegida(o.id)}
            />
            {o.texto}
          </label>
        ))}
      </div>
      {indice === 0 && <p className="texto-secundario">{AVISO_ESTADISTICAS}</p>}
      {error && <p className="texto-error">{error}</p>}
      <button className="boton boton--primario" disabled={!opcionElegida} onClick={onSiguiente}>
        {indice + 1 < test.preguntas.length ? "Siguiente" : "Finalizar test"}
      </button>
    </div>
  );
}

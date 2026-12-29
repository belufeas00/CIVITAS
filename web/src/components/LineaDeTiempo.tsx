import { formulasPresidenciales, resumenEleccion, type Eleccion } from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../lib/apiClient";
import { Icono } from "./Icono";

const SIN_COLOR = "var(--color-borde)";

function Formulas({ eleccion }: { eleccion: Eleccion }) {
  const [todas, setTodas] = useState(false);
  const { data, isError } = useQuery({
    queryKey: ["candidaturas-por-partido", eleccion.id],
    queryFn: () => apiClient.listarCandidaturasPorPartido(eleccion.id),
    throwOnError: false,
  });
  if (isError) return <p className="texto-secundario">No pudimos cargar las fórmulas que compitieron.</p>;
  if (!data) return <p className="texto-secundario">Cargando fórmulas…</p>;
  const formulas = formulasPresidenciales(eleccion, data);
  if (formulas.length === 0) return null;
  const visibles = todas ? formulas : formulas.slice(0, 5);
  return (
    <>
      <h3>Compitieron {formulas.length} fórmulas</h3>
      <ul className="formulas">
        {visibles.map((f) => (
          <li key={f.presidente}>
            <span className="formulas__color" style={{ backgroundColor: f.colorHex ?? SIN_COLOR }} />
            <span>
              <strong>{f.presidente}</strong>
              {f.vicepresidente && ` y ${f.vicepresidente}`}
              <span className="formulas__lista">{f.agrupacion}</span>
            </span>
            {f.gano && <span className="formulas__gano">Ganó</span>}
          </li>
        ))}
      </ul>
      {formulas.length > 5 && (
        <button type="button" className="link-boton" onClick={() => setTodas(!todas)}>
          {todas ? "Ver menos" : `Ver las ${formulas.length}`}
        </button>
      )}
    </>
  );
}

function Hito({ eleccion: e, abierto, alternar }: { eleccion: Eleccion; abierto: boolean; alternar: () => void }) {
  const presidencial = e.tipo === "PRESIDENCIAL";
  const antes = e.gobernaba?.partido?.colorHex ?? SIN_COLOR;
  const despues = e.partidoGanador?.colorHex ?? antes;
  const panel = `eleccion-${e.id}`;
  return (
    <li
      className={`hito ${presidencial ? "hito--presidencial" : ""} ${abierto ? "hito--abierto" : ""}`}
      style={{ "--antes": antes, "--despues": despues } as CSSProperties}
    >
      <span className="hito__anio">{e.anio}</span>
      <span className="hito__marca" />
      <div className="hito__tarjeta">
        <button
          type="button"
          className="hito__cabecera"
          aria-expanded={abierto}
          aria-controls={panel}
          onClick={alternar}
        >
          <span>
            <span className="hito__titulo">
              {e.ganador ? e.ganador.presidente : presidencial ? e.nombre : "Elección legislativa"}
            </span>
            <span className="hito__detalle">
              {e.ganador
                ? `Presidencial · ${e.ganador.alianza}`
                : e.gobernaba
                  ? `Gobernaba ${e.gobernaba.presidente}`
                  : e.nombre}
            </span>
          </span>
          <Icono nombre="desplegar" />
        </button>
        {abierto && (
          <div className="hito__panel" id={panel}>
            <p>{resumenEleccion(e)}</p>
            {presidencial && <Formulas eleccion={e} />}
            <div className="hito__acciones">
              <Link to={`/elecciones/${e.id}`} className="boton boton--primario">
                Ver la elección
              </Link>
              {e.conPropuestas && presidencial && (
                <Link to={`/elecciones/${e.id}/afinidad`} className="boton">
                  Hacer el test de afinidad
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

export function LineaDeTiempo({ elecciones }: { elecciones: Eleccion[] }) {
  const ordenadas = [...elecciones].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const inicial = ordenadas.find((e) => e.tipo === "PRESIDENCIAL")?.id;
  const [abierta, setAbierta] = useState<string | null | undefined>(inicial);
  return (
    <ol className="linea-tiempo">
      {ordenadas.map((e) => (
        <Hito
          key={e.id}
          eleccion={e}
          abierto={abierta === e.id}
          alternar={() => setAbierta(abierta === e.id ? null : e.id)}
        />
      ))}
    </ol>
  );
}

import type { Propuesta } from "@civitas/shared";
import { useState } from "react";
import { BotonFavorito } from "./BotonFavorito";

function TarjetaPropuesta({ p }: { p: Propuesta }) {
  const [abierta, setAbierta] = useState(false);
  const fuente = p.versiones.find((v) => v.fuente)?.fuente;
  return (
    <article className="tarjeta">
      <div className="chips-temas">
        {p.temas.map((t) => (
          <span key={t.id} className="chip-tema">
            {t.nombre}
          </span>
        ))}
      </div>
      <h3>
        {p.titulo}
        <BotonFavorito tipo="propuesta" id={p.id} />
      </h3>
      <p>{p.descripcionResumida}</p>
      {p.versiones.length > 1 ? (
        <button type="button" className="link-boton" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
          {abierta ? "Ocultar cambios" : `Ver cómo cambió (${p.versiones.length} versiones)`}
        </button>
      ) : (
        fuente && (
          <a href={fuente} target="_blank" rel="noopener noreferrer" className="link-fuente">
            Ver fuente ↗
          </a>
        )
      )}
      {abierta && (
        <ul className="historial-versiones">
          {p.versiones.map((v) => (
            <li key={v.id}>
              <strong>
                Versión {v.version} · {new Date(v.fecha).toLocaleDateString("es-AR")}
              </strong>
              <p>{v.descripcion}</p>
              {v.fuente && (
                <a href={v.fuente} target="_blank" rel="noopener noreferrer" className="link-fuente">
                  Ver fuente ↗
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function BloquePropuestas({ propuestas }: { propuestas: Propuesta[] }) {
  if (propuestas.length === 0) return <p className="texto-secundario">Todavía no hay propuestas cargadas.</p>;
  return (
    <div className="grilla-tarjetas">
      {propuestas.map((p) => (
        <TarjetaPropuesta key={p.id} p={p} />
      ))}
    </div>
  );
}

import type { Eleccion, Portada } from "@civitas/shared";
import { useState } from "react";
import { FechasOficiales } from "./FechasOficiales";
import { LineaDeTiempo } from "./LineaDeTiempo";

const FILTROS = [
  { valor: "TODAS", label: "Todas" },
  { valor: "PRESIDENCIAL", label: "Presidenciales" },
  { valor: "LEGISLATIVA", label: "Legislativas" },
  { valor: "PROVINCIAL", label: "Provinciales" },
] as const;

export function Cronologia({ elecciones, portada }: { elecciones?: Eleccion[]; portada?: Portada }) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]["valor"]>("TODAS");
  const visibles = elecciones?.filter((e) => filtro === "TODAS" || e.tipo === filtro);
  const proximas = portada?.novedades.find((n) => n.id === "elecciones-provinciales")?.fechas ?? [];

  return (
    <>
      <p className="inicio__bajada">
        Todas las elecciones nacionales desde 1983. Abrí un año para ver quién ganó y quiénes compitieron. El color de
        la línea es el del partido que gobernaba.
      </p>
      <div className="filtros-tipo" role="group" aria-label="Tipo de elección">
        {FILTROS.map((f) => (
          <button
            key={f.valor}
            type="button"
            aria-pressed={filtro === f.valor}
            className={`chip-filtro ${filtro === f.valor ? "chip-filtro--activo" : ""}`}
            onClick={() => setFiltro(f.valor)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!elecciones && <p>Cargando…</p>}
      {filtro === "PROVINCIAL" && proximas.length > 0 && (
        <>
          <h3>Próximas elecciones provinciales</h3>
          <FechasOficiales fechas={proximas} />
        </>
      )}
      {visibles && visibles.length > 0 && <LineaDeTiempo key={filtro} elecciones={visibles} />}
      {visibles?.length === 0 && (
        <p className="texto-secundario">
          {filtro === "PROVINCIAL"
            ? "Todavía no cargamos los resultados de elecciones provinciales anteriores: cada provincia publica los suyos por separado."
            : "No hay elecciones cargadas."}
        </p>
      )}
    </>
  );
}

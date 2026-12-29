import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";
import { ResultadoLegislativo } from "../components/ResultadoLegislativo";
import { useTextoEnUrl } from "../lib/useTextoEnUrl";

type FiltroTipo = "TODO" | "LEY" | "PROYECTO";
const FILTROS: { valor: FiltroTipo; label: string }[] = [
  { valor: "TODO", label: "Todo" },
  { valor: "LEY", label: "Leyes sancionadas" },
  { valor: "PROYECTO", label: "Proyectos en trámite" },
];
const POR_PAGINA = 20;

export function PoderLegislativoPage() {
  const [params, setParams] = useSearchParams();
  const { texto, setTexto, buscado } = useTextoEnUrl("q");
  const tipo = FILTROS.find((f) => f.valor === params.get("tipo"))?.valor ?? "TODO";
  const [anio, setAnio] = useState(params.get("anio") ?? "");
  const anioElegido = /^\d{4}$/.test(anio) ? anio : "";
  const pagina = Math.max(1, Number(params.get("pagina")) || 1);

  function cambiar(clave: "tipo" | "anio" | "pagina", valor: string) {
    setParams(
      (previos) => {
        const nuevos = new URLSearchParams(previos);
        nuevos.delete("pagina");
        if (valor) nuevos.set(clave, valor);
        else nuevos.delete(clave);
        return nuevos;
      },
      { replace: true, preventScrollReset: clave !== "pagina" },
    );
  }

  const { data, isLoading, isError } = useQuery({
    throwOnError: false,
    queryKey: ["actividad-legislativa", tipo, anioElegido, buscado, pagina],
    queryFn: () =>
      apiClient.listarActividadLegislativa({
        tipo: tipo === "TODO" ? undefined : tipo,
        anio: anioElegido ? Number(anioElegido) : undefined,
        query: buscado || undefined,
        pagina,
        porPagina: POR_PAGINA,
      }),
    placeholderData: (anterior) => anterior,
  });

  const totalPaginas = data ? Math.min(100, Math.max(1, Math.ceil(data.total / POR_PAGINA))) : 1;

  return (
    <div>
      <H1>Leyes y proyectos</H1>
      <p className="texto-secundario">
        Lo que aprobó el Congreso y lo que todavía está en trámite, de lo más nuevo a lo más viejo. Tocá una entrada
        para ver de qué trata y quién la votó.
      </p>
      {data?.catalogo && (
        <p className="texto-secundario">
          Las leyes salen de Infoleg, el catálogo oficial, que hoy llega hasta la ley{" "}
          {Number(data.catalogo.numeroLey).toLocaleString("es-AR")} (
          {new Date(data.catalogo.fecha).toLocaleDateString("es-AR", { timeZone: "UTC" })}
          ). Las posteriores se suman cuando Infoleg las publica; mientras tanto agregamos a mano las que mencionamos en
          CIVITAS.
        </p>
      )}

      <div className="filtros-tipo">
        {FILTROS.map((f) => (
          <button
            key={f.valor}
            type="button"
            className={`chip-filtro ${tipo === f.valor ? "chip-filtro--activo" : ""}`}
            onClick={() => cambiar("tipo", f.valor === "TODO" ? "" : f.valor)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="filtros">
        <label>
          Buscar
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ej: ley bases, 27.742"
          />
        </label>
        <label>
          Año
          <input
            value={anio}
            onChange={(e) => {
              const nuevo = e.target.value.replace(/\D/g, "").slice(0, 4);
              setAnio(nuevo);
              if (nuevo.length === 4 || nuevo === "") cambiar("anio", nuevo);
            }}
            placeholder="Ej: 2024"
            inputMode="numeric"
          />
        </label>
      </div>

      {isLoading && <p className="pagina-cargando">Cargando…</p>}
      {isError && <p className="texto-error">No pudimos cargar la actividad legislativa.</p>}
      {data && data.items.length === 0 && <p>No hay resultados para ese filtro.</p>}

      {data && data.items.length > 0 && (
        <>
          <p className="texto-secundario">{data.total.toLocaleString("es-AR")} resultados</p>
          <ul className="historial-votos">
            {data.items.map((item) => (
              <li key={`${item.tipo}-${item.id}`}>
                <ResultadoLegislativo item={item} />
              </li>
            ))}
          </ul>

          {totalPaginas > 1 && (
            <div className="paginacion">
              <button className="boton" disabled={pagina <= 1} onClick={() => cambiar("pagina", String(pagina - 1))}>
                ← Anterior
              </button>
              <span className="texto-secundario">
                Página {pagina} de {totalPaginas}
              </span>
              <button
                className="boton"
                disabled={pagina >= totalPaginas}
                onClick={() => cambiar("pagina", String(pagina + 1))}
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

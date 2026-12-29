import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ChipPartido } from "../components/ChipPartido";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";

export function ComparadorPage() {
  const { id: eleccionId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const candidatoIds = useMemo(() => (searchParams.get("candidatos") ?? "").split(",").filter(Boolean), [searchParams]);

  const [temasSeleccionados, setTemasSeleccionados] = useState<string[]>([]);

  const { data: temas } = useQuery({ queryKey: ["temas"], queryFn: () => apiClient.listarTemas() });

  const { data: resultado, isLoading } = useQuery({
    queryKey: ["comparador", eleccionId, candidatoIds, temasSeleccionados],
    queryFn: () =>
      apiClient.comparar({
        eleccionId: eleccionId!,
        candidatoIds,
        temaIds: temasSeleccionados.length > 0 ? temasSeleccionados : undefined,
      }),
    enabled: !!eleccionId && candidatoIds.length >= 2,
  });

  function toggleTema(temaId: string) {
    setTemasSeleccionados((prev) => (prev.includes(temaId) ? prev.filter((t) => t !== temaId) : [...prev, temaId]));
  }

  const volver = <Link to={`/elecciones/${eleccionId}`}>← Volver a la elección</Link>;
  if (candidatoIds.length < 2) {
    return (
      <div>
        <H1>Comparar propuestas</H1>
        <p>Marcá al menos dos candidatos en la página de la elección. {volver}</p>
      </div>
    );
  }

  return (
    <div>
      <p>{volver}</p>
      <H1>Comparar propuestas</H1>
      <p className="texto-secundario">Elegí uno o más temas para ver solo esos, o dejalos todos.</p>

      <div className="filtros-tipo">
        {temas?.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={temasSeleccionados.includes(t.id)}
            className={`chip-filtro ${temasSeleccionados.includes(t.id) ? "chip-filtro--activo" : ""}`}
            onClick={() => toggleTema(t.id)}
          >
            {t.nombre}
          </button>
        ))}
      </div>

      {isLoading && <p>Cargando…</p>}

      {resultado && (
        <div className="tabla-comparadora-wrapper">
          <table className="tabla-comparadora">
            <thead>
              <tr>
                <th scope="col">Tema</th>
                {resultado.candidatos.map((c) => (
                  <th key={c.id} scope="col">
                    <ChipPartido partido={c.partido} />
                    <div>
                      {c.nombre} {c.apellido}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {resultado.filas.map((fila) => (
                <tr key={fila.tema.id}>
                  <th scope="row">{fila.tema.nombre}</th>
                  {resultado.candidatos.map((c) => {
                    const propuestas = fila.celdas.find((x) => x.candidatoId === c.id)?.propuestas ?? [];
                    return (
                      <td key={c.id}>
                        <span className="tabla-comparadora__quien">
                          {c.nombre} {c.apellido}
                        </span>
                        {propuestas.length === 0 && <span className="texto-secundario">Sin propuestas cargadas</span>}
                        {propuestas.map((p) => (
                          <div key={p.id} className="tabla-comparadora__propuesta">
                            <strong>{p.titulo}</strong>
                            <p>{p.descripcionResumida}</p>
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

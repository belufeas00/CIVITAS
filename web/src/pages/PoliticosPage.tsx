import { useQuery } from "@tanstack/react-query";
import { H1 } from "../components/H1";
import { ResultadoPersona } from "../components/ResultadoPersona";
import { apiClient } from "../lib/apiClient";
import { useTextoEnUrl } from "../lib/useTextoEnUrl";

export function PoliticosPage() {
  const { texto, setTexto, buscado } = useTextoEnUrl("nombre");

  const { data } = useQuery({
    queryKey: ["personas", buscado],
    queryFn: () => apiClient.buscarPersonas(buscado),
    placeholderData: (anterior) => anterior,
  });

  return (
    <div>
      <H1>Políticos</H1>
      <p className="texto-secundario">
        Buscá a legisladores, candidatos y funcionarios para ver sus cargos, candidaturas y votos.
      </p>
      <div className="filtros buscador-politicos">
        <label>
          Nombre o apellido
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Por ejemplo, Bullrich"
            autoComplete="off"
          />
        </label>
      </div>
      {!data ? (
        <p>Cargando…</p>
      ) : (
        <>
          <h2 aria-live="polite">
            {buscado ? `${data.total} ${data.total === 1 ? "resultado" : "resultados"}` : "Con trayectoria completa"}
          </h2>
          {buscado && data.total === 0 && (
            <p>No encontramos a nadie con ese nombre. Escribí al menos 3 letras o probá solo con el apellido.</p>
          )}
          {data.total > data.personas.length && (
            <p className="texto-secundario">
              Mostramos los primeros {data.personas.length}. Agregá el nombre para encontrarlo más rápido.
            </p>
          )}
          <ul className="grilla-filas">
            {data.personas.map((p) => (
              <li key={`${p.tipo}-${p.id}-${p.nombre}`}>
                <ResultadoPersona persona={p} marcarTrayectoria={!!buscado} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

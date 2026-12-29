import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { diasDelMes, hoyEnArgentina, nombreDeDia, nombreDeMes, type TipoActividadPolitica } from "@civitas/shared";
import { Calendario } from "../components/Calendario";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";
import { useTextoEnUrl } from "../lib/useTextoEnUrl";
import { ETIQUETA_TIPO_ACTIVIDAD, ListaActividades } from "../components/ListaActividades";

const POR_PAGINA = 20;

export function AgendaPage() {
  const [tipo, setTipo] = useState<TipoActividadPolitica | "">("");
  const { texto: query, setTexto: setQuery, buscado: texto } = useTextoEnUrl("q");
  const [pagina, setPagina] = useState(1);
  const [mes, setMes] = useState(() => hoyEnArgentina().slice(0, 7));
  const [dia, setDia] = useState<string | null>(null);
  const ultimoDia = diasDelMes(mes).dias.at(-1);
  const [desde, hasta] = dia ? [dia, dia] : texto ? [undefined, undefined] : [`${mes}-01`, ultimoDia];

  const { data: cantidades } = useQuery({
    queryKey: ["actividades-por-dia", mes, tipo, texto],
    queryFn: () => apiClient.contarActividadesPorDia(mes, { tipo: tipo || undefined, query: texto || undefined }),
  });
  const { data, isLoading } = useQuery({
    queryKey: ["actividades", tipo, texto, desde, hasta, pagina],
    queryFn: () =>
      apiClient.listarActividades({
        tipo: tipo || undefined,
        query: texto || undefined,
        desde,
        hasta,
        pagina,
        porPagina: POR_PAGINA,
      }),
    placeholderData: (anterior) => anterior,
  });
  const totalPaginas = data ? Math.max(1, Math.ceil(data.total / POR_PAGINA)) : 1;

  return (
    <div>
      <H1>Agenda política</H1>
      <p className="texto-secundario">Actividad de legisladores y funcionarios, día por día.</p>
      <div className="filtros">
        <label>
          Tipo
          <select
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value as TipoActividadPolitica | "");
              setPagina(1);
            }}
          >
            <option value="">Todas</option>
            {(Object.keys(ETIQUETA_TIPO_ACTIVIDAD) as TipoActividadPolitica[]).map((t) => (
              <option key={t} value={t}>
                {ETIQUETA_TIPO_ACTIVIDAD[t]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Buscar
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setDia(null);
              setPagina(1);
            }}
            placeholder="Título, descripción o persona"
          />
        </label>
      </div>
      <div className="agenda-dividida">
        <Calendario
          mes={mes}
          hoy={hoyEnArgentina()}
          dia={dia}
          cantidades={cantidades ?? {}}
          alCambiarMes={(nuevo) => {
            setMes(nuevo);
            setDia(null);
            setPagina(1);
          }}
          alElegirDia={(nuevo) => {
            setDia(nuevo);
            setPagina(1);
          }}
        />
        <section aria-label="Actividades">
          <h2 className="agenda-dividida__titulo">
            {dia ? nombreDeDia(dia) : texto ? "Resultados de todas las fechas" : nombreDeMes(mes)}
            {data && <span className="texto-secundario"> · {data.total}</span>}
          </h2>
          {dia && (
            <button
              type="button"
              className="link-boton"
              onClick={() => {
                setDia(null);
                setPagina(1);
              }}
            >
              {texto ? "Ver todas las fechas" : "Ver todo el mes"}
            </button>
          )}
          {isLoading && <p className="pagina-cargando">Cargando…</p>}
          {data && (
            <ListaActividades actividades={data.actividades} vacio="No hay actividades cargadas para esta búsqueda." />
          )}
          {totalPaginas > 1 && (
            <div className="paginacion">
              <button className="boton" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>
                ← Anterior
              </button>
              <span className="texto-secundario">
                Página {pagina} de {totalPaginas}
              </span>
              <button className="boton" disabled={pagina >= totalPaginas} onClick={() => setPagina((p) => p + 1)}>
                Siguiente →
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  fechaSinHora,
  agruparPor,
  armarVistaPorPartido,
  nombreDistrito,
  nombreLegible,
  sinTildes,
  tituloDesdeMayusculas,
  type Camara,
  type VotacionResumen,
} from "@civitas/shared";
import { ColumnasPorBloque } from "../components/ColumnasPorBloque";
import { H1 } from "../components/H1";
import { Hemiciclo } from "../components/Hemiciclo";
import { TarjetasVotos } from "../components/TarjetasVotos";
import { VotacionInfo } from "../components/VotacionInfo";
import { apiClient } from "../lib/apiClient";

const COLOR_OTROS = "var(--viz-cat-otros)";
const NOMBRE_CAMARA: Record<Camara, string> = { DIPUTADOS: "Diputados", SENADO: "Senado" };
const ANIO_DESDE = 2005;
const LARGO_MAX_TITULO_OPCION = 80;

function truncarTitulo(titulo: string): string {
  return titulo.length > LARGO_MAX_TITULO_OPCION ? `${titulo.slice(0, LARGO_MAX_TITULO_OPCION)}…` : titulo;
}

export function HemicicloPage() {
  const [camara, setCamara] = useState<Camara>("DIPUTADOS");
  const [anio, setAnio] = useState<number | "">("");
  const [actaId, setActaId] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const anios = useMemo(() => {
    const actual = new Date().getFullYear();
    return Array.from({ length: actual - ANIO_DESDE + 1 }, (_, i) => actual - i);
  }, []);

  const { data: legisladores } = useQuery({
    queryKey: ["legisladores", camara],
    queryFn: () => apiClient.listarLegisladores({ camara, vigente: true }),
  });

  const { data: composicion } = useQuery({
    queryKey: ["composicion", camara, anio],
    queryFn: () => apiClient.obtenerComposicion(camara, Number(anio)),
    enabled: anio !== "",
  });
  const integrantes = anio === "" ? legisladores : composicion === null ? null : composicion?.integrantes;

  const columnasNomina = useMemo(() => {
    const texto = sinTildes(busqueda.trim());
    const encontrados = (integrantes ?? [])
      .map((l) => ({
        id: l.id,
        nombre: nombreLegible(l.nombreCompleto),
        subtitulo: l.distrito ? nombreDistrito(l.distrito) : "Provincia sin datos",
        bloque: tituloDesdeMayusculas(l.bloqueActual ?? "Sin bloque"),
      }))
      .filter((l) => sinTildes(`${l.nombre} ${l.subtitulo} ${l.bloque}`).includes(texto));
    return agruparPor(encontrados, (l) => l.bloque).sort((a, b) => b[1].length - a[1].length);
  }, [integrantes, busqueda]);

  const { data: leyesDelAnio } = useQuery({
    queryKey: ["leyes-hemiciclo", camara, anio],
    queryFn: () => apiClient.listarVotaciones({ camara, anio: anio || undefined, conLey: true }),
    enabled: anio !== "",
  });

  const { data: expedientesDelAnio } = useQuery({
    queryKey: ["expedientes-hemiciclo", camara, anio],
    queryFn: () => apiClient.listarVotaciones({ camara, anio: anio || undefined, conLey: false }),
    enabled: anio !== "",
  });

  const { data: votacionSeleccionada } = useQuery({
    queryKey: ["votacion", camara, actaId],
    queryFn: () => apiClient.obtenerVotacion(camara, actaId!),
    enabled: !!actaId,
  });

  const vista = useMemo(() => (integrantes ? armarVistaPorPartido(integrantes, COLOR_OTROS) : null), [integrantes]);

  function cambiarCamara(nueva: Camara) {
    setCamara(nueva);
    setActaId(null);
    setAnio("");
  }

  function cambiarAnio(valor: string) {
    setAnio(valor ? Number(valor) : "");
    setActaId(null);
  }

  const opcion = (v: VotacionResumen) => (
    <option key={v.id} value={v.actaIdOrigen}>
      {fechaSinHora(v.fecha)} — {truncarTitulo(v.titulo)}
    </option>
  );
  const cargandoVotaciones = anio !== "" && (!leyesDelAnio || !expedientesDelAnio);
  const sinVotaciones = leyesDelAnio?.length === 0 && expedientesDelAnio?.length === 0;

  return (
    <div>
      <H1>Cómo se compone el Congreso</H1>
      <p className="texto-secundario">
        Cada punto es una banca. Elegí un año para ver cómo estaba formada la cámara, o una votación para ver cómo votó
        cada uno.
      </p>

      <div className="filtros-tipo">
        {(Object.keys(NOMBRE_CAMARA) as Camara[]).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={camara === c}
            className={`chip-filtro ${camara === c ? "chip-filtro--activo" : ""}`}
            onClick={() => cambiarCamara(c)}
          >
            {NOMBRE_CAMARA[c]}
          </button>
        ))}
      </div>
      <div className="filtros">
        <label>
          Año
          <select value={anio} onChange={(e) => cambiarAnio(e.target.value)}>
            <option value="">Hoy</option>
            {anios.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        {anio !== "" && !sinVotaciones && (
          <label>
            Votación
            <select
              value={actaId ?? ""}
              onChange={(e) => setActaId(e.target.value || null)}
              disabled={cargandoVotaciones}
            >
              <option value="">{cargandoVotaciones ? "Cargando…" : "Elegí una votación"}</option>
              {!!leyesDelAnio?.length && <optgroup label="Leyes">{leyesDelAnio.map(opcion)}</optgroup>}
              {!!expedientesDelAnio?.length && (
                <optgroup label="Otras votaciones">{expedientesDelAnio.map(opcion)}</optgroup>
              )}
            </select>
          </label>
        )}
      </div>

      {anio !== "" && sinVotaciones && (
        <p>
          No tenemos votaciones de {NOMBRE_CAMARA[camara]} de {anio}. Sin ellas no podemos mostrar cómo estaba formada
          la cámara.
          {camara === "DIPUTADOS" && " De Diputados solo conseguimos las de 2019 y 2020."}
        </p>
      )}

      {votacionSeleccionada ? (
        <VotacionInfo votacion={votacionSeleccionada} dentroDe="modal" />
      ) : integrantes === null && !actaId ? null : actaId || !vista ? (
        <p className="pagina-cargando">Cargando…</p>
      ) : (
        <>
          {composicion && anio !== "" && (
            <>
              <h2>
                {camara === "SENADO" ? "El Senado" : "Diputados"} en {anio}
              </h2>
              <p className="texto-secundario">
                {composicion.votaciones} {composicion.votaciones === 1 ? "votación" : "votaciones"} en el año. Las
                bancas son las del {new Date(composicion.fecha).toLocaleDateString("es-AR", { timeZone: "UTC" })}, la
                última con la nómina completa.
              </p>
              <TarjetasVotos conteo={composicion.conteo} anual />
            </>
          )}
          <Hemiciclo asientos={vista.asientos} leyenda={vista.leyenda} />
          <h2>
            {anio === "" ? "Quiénes integran" : "Quiénes integraban"} {camara === "SENADO" ? "el Senado" : "Diputados"}{" "}
            {anio === "" ? "hoy" : `en ${anio}`}
          </h2>
          <div className="filtros">
            <label>
              Buscar
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Nombre, bloque o provincia"
              />
            </label>
          </div>
          {columnasNomina.length > 0 ? (
            <ColumnasPorBloque grupos={columnasNomina} abiertas={busqueda.trim().length > 2} />
          ) : (
            <p>Nadie coincide con esa búsqueda.</p>
          )}
          <p className="texto-secundario">
            Fuentes: datos abiertos de la Cámara de Diputados y sitio oficial del Senado.
          </p>
        </>
      )}
    </div>
  );
}

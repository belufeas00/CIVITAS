import { useQuery } from "@tanstack/react-query";
import { useState, type CSSProperties } from "react";
import { Link, useParams } from "react-router-dom";
import {
  fechaSinHora,
  leyesVotadas,
  nombreDistrito,
  nombreLegible,
  tituloDesdeMayusculas,
  type Camara,
} from "@civitas/shared";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";
import { VotacionModal } from "../components/VotacionModal";
import { BloquePropuestas } from "../components/BloquePropuestas";
import { BotonFavorito } from "../components/BotonFavorito";
import { ListaActividades } from "../components/ListaActividades";
import { BarraVotos } from "../components/BarraVotos";
import { Historial } from "../components/Historial";
import { Pestanas, type Pestana } from "../components/Pestanas";
import { CLASE_VOTO, ETIQUETA_VOTO } from "../lib/hemiciclo";
import { useAppSelector } from "../store/hooks";

const POR_PAGINA = 15;

const NOMBRE_CAMARA: Record<Camara, string> = {
  DIPUTADOS: "Diputados",
  SENADO: "Senado",
};

export function LegisladorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [pagina, setPagina] = useState(1);
  const conSesion = useAppSelector((e) => e.auth.status === "listo");
  const [votacionAbierta, setVotacionAbierta] = useState<{ camara: Camara; actaId: string } | null>(null);
  const [soloLeyes, setSoloLeyes] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["legislador", id, pagina, soloLeyes],
    queryFn: () => apiClient.obtenerLegislador(id!, pagina, POR_PAGINA, soloLeyes),
    enabled: !!id,
    placeholderData: (anterior) => anterior,
  });

  function cambiarFiltro(valor: boolean) {
    setSoloLeyes(valor);
    setPagina(1);
  }

  const { data: propuestas } = useQuery({
    queryKey: ["propuestas-partido", data?.candidato?.partido.id],
    queryFn: () => apiClient.listarPropuestas({ partidoId: data!.candidato!.partido.id }),
    enabled: !!data?.candidato,
  });

  if (isLoading || !data) return <p className="pagina-cargando">Cargando…</p>;

  const totalPaginas = Math.max(1, Math.ceil(data.total / POR_PAGINA));

  const { legislador, candidato } = data;
  const secciones: Pestana[] = [];
  if (data.total > 0 || soloLeyes) {
    secciones.push({
      id: "votos",
      titulo: "Votos",
      cantidad: Object.values(data.resumenVotos).reduce((a, b) => a + b, 0),
      contenido: (
        <>
          <BarraVotos conteo={data.resumenVotos} />
          <div className="filtros-tipo">
            <button
              type="button"
              className={`chip-filtro ${!soloLeyes ? "chip-filtro--activo" : ""}`}
              onClick={() => cambiarFiltro(false)}
            >
              Todas las votaciones
            </button>
            <button
              type="button"
              className={`chip-filtro ${soloLeyes ? "chip-filtro--activo" : ""}`}
              onClick={() => cambiarFiltro(true)}
            >
              Solo leyes sancionadas ({data.totalVotosEnLeyes})
            </button>
          </div>
          {soloLeyes && data.total === 0 && (
            <p className="texto-secundario">
              Ninguna de sus votaciones está vinculada a una ley (el cruce ley↔votación hoy existe solo para Senado).
            </p>
          )}
          <ul className="historial-votos">
            {data.historial.map((v) => (
              <li key={v.votacionId}>
                <button
                  className="fila-voto fila-voto--boton"
                  onClick={() => setVotacionAbierta({ camara: v.camara, actaId: v.actaIdOrigen })}
                >
                  <span className={CLASE_VOTO[v.voto] ?? "chip-voto"}>{ETIQUETA_VOTO[v.voto]}</span>
                  <span className="fila-voto__contenido">
                    <strong>{v.titulo}</strong>
                    <span className="texto-secundario">
                      {fechaSinHora(v.fecha)} · Resultado: {v.resultado.toLowerCase()}
                      {v.leyes.length > 0 && ` · ${leyesVotadas(v.leyes)}`}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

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
        </>
      ),
    });
  }
  if (candidato) {
    secciones.push({
      id: "propuestas",
      titulo: "Propuestas",
      cantidad: propuestas?.length,
      contenido: <BloquePropuestas propuestas={propuestas ?? []} />,
    });
  }
  if (
    data.trayectoria.length + data.cargosPublicos.length + data.candidaturas.length + data.historialBloques.length >
    0
  ) {
    secciones.push({
      id: "trayectoria",
      titulo: "Trayectoria",
      contenido: (
        <>
          <Historial
            trayectoria={data.trayectoria}
            cargosPublicos={data.cargosPublicos}
            candidaturas={data.candidaturas}
          />
          {data.historialBloques.length > 0 && (
            <>
              <h2>Bloques por los que pasó</h2>
              <p className="texto-secundario">Según el bloque con el que votó en cada votación registrada.</p>
              <ol className="historial-votos">
                {data.historialBloques.map((b) => (
                  <li key={`${b.bloque}-${b.desde}`} className="fila-voto">
                    <span className="fila-voto__contenido">
                      <strong>{tituloDesdeMayusculas(b.bloque)}</strong>
                      <span className="texto-secundario">
                        {fechaSinHora(b.desde)} → {fechaSinHora(b.hasta)} · {b.votos} votos
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </>
      ),
    });
  }
  if (data.actividadesRecientes.length > 0) {
    secciones.push({
      id: "actividad",
      titulo: "Actividad reciente",
      contenido: (
        <>
          <ListaActividades actividades={data.actividadesRecientes} vacio="" />
          <Link to="/agenda" className="link-fuente">
            Ver la agenda completa →
          </Link>
        </>
      ),
    });
  }

  return (
    <div key={legislador.id}>
      <header
        className="portada"
        style={{ "--partido": candidato?.partido.colorHex ?? "var(--color-primario)" } as CSSProperties}
      >
        <div className="chips-encabezado">
          <span className={`chip-camara chip-camara--${legislador.camara.toLowerCase()}`}>
            {NOMBRE_CAMARA[legislador.camara]}
          </span>
          {data.esOficialismo && <span className="badge-oficialismo">Oficialismo</span>}
        </div>
        <H1 titulo={nombreLegible(legislador.nombreCompleto)}>
          {nombreLegible(legislador.nombreCompleto)} <BotonFavorito tipo="legislador" id={legislador.id} />
        </H1>
        <p>
          {legislador.bloqueActual ? tituloDesdeMayusculas(legislador.bloqueActual) : "Bloque sin datos"}
          {legislador.distrito && ` · ${nombreDistrito(legislador.distrito)}`}
        </p>
        {legislador.partidoOAlianza && (
          <p className="texto-secundario">Electo por {tituloDesdeMayusculas(legislador.partidoOAlianza)}</p>
        )}
        {candidato?.biografia && <p>{candidato.biografia}</p>}
        {candidato?.companeroFormula && (
          <p className="texto-secundario">
            Vice: <strong>{candidato.companeroFormula}</strong>
            {candidato.companeroFormulaBiografia && `. ${candidato.companeroFormulaBiografia}`}
          </p>
        )}
        {conSesion && <p className="texto-secundario">Marcá la estrella para recibir un aviso cada vez que vote.</p>}
      </header>

      <Pestanas pestanas={secciones} />

      {votacionAbierta && (
        <VotacionModal
          camara={votacionAbierta.camara}
          actaId={votacionAbierta.actaId}
          onClose={() => setVotacionAbierta(null)}
        />
      )}
    </div>
  );
}

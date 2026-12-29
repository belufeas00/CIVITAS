import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  nombreLegible,
  type NivelFuente,
  type NodoOrganigrama,
  type PoderEstado,
  type TipoOrganismo,
} from "@civitas/shared";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";
import { ListaActividades } from "../components/ListaActividades";
import { OrganigramaVisual } from "../components/OrganigramaVisual";

const PODERES: { valor: PoderEstado | ""; label: string }[] = [
  { valor: "", label: "Todos" },
  { valor: "EJECUTIVO", label: "Ejecutivo" },
  { valor: "LEGISLATIVO", label: "Legislativo" },
  { valor: "JUDICIAL", label: "Judicial" },
  { valor: "EXTRAPODER", label: "Órganos extrapoder" },
];

export const ETIQUETA_TIPO_ORGANISMO: Record<TipoOrganismo, string> = {
  PRESIDENCIA: "Presidencia",
  JEFATURA_DE_GABINETE: "Jefatura de Gabinete",
  MINISTERIO: "Ministerio",
  SECRETARIA: "Secretaría",
  SUBSECRETARIA: "Subsecretaría",
  ORGANISMO_DESCENTRALIZADO: "Organismo descentralizado",
  EMPRESA_ESTATAL: "Empresa estatal",
  CAMARA_LEGISLATIVA: "Cámara legislativa",
  COMISION: "Comisión",
  TRIBUNAL: "Tribunal",
  OTRO: "Otro",
};

export const ETIQUETA_NIVEL_FUENTE: Record<NivelFuente, string> = {
  A: "Fuente primaria",
  B: "Fuente secundaria",
  C: "Hemeroteca (sin verificar)",
};

function Nodo({ nodo, nivel }: { nodo: NodoOrganigrama; nivel: number }) {
  const contenido = (
    <span className="nodo-organigrama__contenido">
      <span>
        <Link to={`/estado/organismos/${nodo.id}`}>
          <strong>{nodo.nombre}</strong>
          {nodo.sigla ? ` (${nodo.sigla})` : ""}
        </Link>
        {nodo.hijos.length > 0 && <span className="texto-secundario"> · {nodo.hijos.length}</span>}
      </span>
      <span className="texto-secundario">
        {ETIQUETA_TIPO_ORGANISMO[nodo.tipo]}
        {nodo.titulares.length > 0 && ` · ${nodo.titulares.map((t) => `${t.cargo}: ${t.personaNombre}`).join(" · ")}`}
      </span>
    </span>
  );
  if (nodo.hijos.length === 0) return <li className="nodo-organigrama nodo-organigrama--hoja">{contenido}</li>;
  return (
    <li className="nodo-organigrama">
      <details open={nivel < 1}>
        <summary>{contenido}</summary>
        <ul className="arbol-organigrama">
          {nodo.hijos.map((h) => (
            <Nodo key={h.id} nodo={h} nivel={nivel + 1} />
          ))}
        </ul>
      </details>
    </li>
  );
}

export function EstadoPage() {
  const [poder, setPoder] = useState<PoderEstado | "">("");
  const { data: arbol, isLoading } = useQuery({
    queryKey: ["organigrama", poder],
    queryFn: () => apiClient.obtenerOrganigrama(poder || undefined),
  });

  return (
    <div>
      <H1>Estructura del Estado</H1>
      <p className="texto-secundario">
        Organismos vigentes y quién los encabeza hoy. Tocá uno para ver su historia, todos los que pasaron por sus
        cargos y su actividad reciente. Ver también la <Link to="/agenda">agenda de actividad política</Link>.
      </p>
      <div className="filtros-tipo">
        {PODERES.map((p) => (
          <button
            key={p.valor}
            type="button"
            className={`chip-filtro ${poder === p.valor ? "chip-filtro--activo" : ""}`}
            onClick={() => setPoder(p.valor)}
          >
            {p.label}
          </button>
        ))}
      </div>
      {isLoading && <p className="pagina-cargando">Cargando…</p>}
      {arbol?.length === 0 && <p className="texto-secundario">Todavía no cargamos el organigrama de esta sección.</p>}
      {arbol && arbol.length > 0 && (
        <>
          <OrganigramaVisual arbol={arbol} />
          <h2>Todos los organismos</h2>
          <ul className="arbol-organigrama arbol-organigrama--raiz">
            {arbol.map((n) => (
              <Nodo key={n.id} nodo={n} nivel={0} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function OrganismoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: o, isLoading } = useQuery({
    queryKey: ["organismo", id],
    queryFn: () => apiClient.obtenerOrganismo(id!),
    enabled: !!id,
  });
  if (isLoading || !o) return <p className="pagina-cargando">Cargando…</p>;

  const fecha = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("es-AR", { timeZone: "UTC" }) : null);
  return (
    <div>
      <p className="texto-secundario">
        <Link to="/estado">Estructura del Estado</Link>
        {o.padre && (
          <>
            {" › "}
            <Link to={`/estado/organismos/${o.padre.id}`}>{o.padre.nombre}</Link>
          </>
        )}
      </p>
      <H1 titulo={o.nombre}>
        {o.nombre}
        {o.sigla ? ` (${o.sigla})` : ""}
      </H1>
      <p className="texto-secundario">
        {ETIQUETA_TIPO_ORGANISMO[o.tipo]} · Poder {o.poder.toLowerCase()}
        {o.vigenteDesde && ` · Desde ${fecha(o.vigenteDesde)}`}
        {o.vigenteHasta && ` · Disuelto el ${fecha(o.vigenteHasta)}`}
        {o.normaCreacion && ` · ${o.normaCreacion}`}
      </p>
      <p className="texto-secundario">
        {ETIQUETA_NIVEL_FUENTE[o.nivelFuente]}: {o.fuenteDescripcion}
        {o.fuenteUrl && (
          <>
            {" · "}
            <a href={o.fuenteUrl} target="_blank" rel="noopener noreferrer" className="link-fuente">
              Ver fuente ↗
            </a>
          </>
        )}
        {o.sitioWeb && (
          <>
            {" · "}
            <a href={o.sitioWeb} target="_blank" rel="noopener noreferrer" className="link-fuente">
              Sitio oficial ↗
            </a>
          </>
        )}
      </p>

      {o.hijos.length > 0 && (
        <>
          <h2>Dependencias ({o.hijos.length})</h2>
          <ul className="historial-votos">
            {o.hijos.map((h) => (
              <li key={h.id}>
                <Link to={`/estado/organismos/${h.id}`} className="fila-voto">
                  <span className="fila-voto__contenido">
                    <strong>{h.nombre}</strong>
                    <span className="texto-secundario">{ETIQUETA_TIPO_ORGANISMO[h.tipo]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Quiénes ocuparon sus cargos ({o.cargos.length})</h2>
      {o.cargos.length === 0 ? (
        <p className="texto-secundario">Todavía no cargamos titulares para este organismo.</p>
      ) : (
        <ul className="historial-votos">
          {o.cargos.map((c) => (
            <li key={c.id} className="fila-voto">
              <span className="fila-voto__contenido">
                <strong>
                  {c.cargo}:{" "}
                  {c.legisladorId ? (
                    <Link to={`/legislatura/legisladores/${c.legisladorId}`}>{nombreLegible(c.personaNombre)}</Link>
                  ) : (
                    nombreLegible(c.personaNombre)
                  )}
                </strong>
                <span className="texto-secundario">
                  {fecha(c.desde) ?? "?"} → {c.hasta ? fecha(c.hasta) : "en funciones"}
                  {c.normaDesignacion && ` · ${c.normaDesignacion}`} · {ETIQUETA_NIVEL_FUENTE[c.nivelFuente]}:{" "}
                  {c.fuenteDescripcion}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}

      <h2>Actividad reciente</h2>
      <ListaActividades actividades={o.actividadesRecientes} vacio="Sin actividades cargadas para este organismo." />
    </div>
  );
}

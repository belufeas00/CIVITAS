import {
  agruparPor,
  CARGOS_LEGISLATIVOS,
  nombreDistrito,
  nombreLegible,
  tituloDesdeMayusculas,
  type CandidaturaResumen,
  type ListaElectoralAnio,
} from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import { useState, type CSSProperties } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { BloquePropuestas } from "../components/BloquePropuestas";
import { ChipPartido } from "../components/ChipPartido";
import { H1 } from "../components/H1";
import { Icono } from "../components/Icono";
import { Pestanas } from "../components/Pestanas";
import { apiClient } from "../lib/apiClient";

const NOMBRE_CAMARA: Record<string, string> = { DIPUTADOS: "Diputados", SENADO: "Senado" };
const FORMULA = "PRESIDENTE Y VICEPRESIDENTE";

function Candidatura({ c }: { c: CandidaturaResumen }) {
  const nombre = nombreLegible(c.nombreCompleto);
  const destino = c.legisladorId
    ? `/legislatura/legisladores/${c.legisladorId}`
    : c.candidatoId
      ? `/candidatos/${c.candidatoId}`
      : null;
  return (
    <li>
      {destino ? <Link to={destino}>{nombre}</Link> : nombre}
      {c.subcategoria.startsWith("SUPLENTE") && <span className="texto-secundario"> · suplente</span>}
      {c.subcategoria === "VICEPRESIDENTE" && <span className="texto-secundario"> · vice</span>}
    </li>
  );
}

function DetalleAnio({ anio }: { anio: ListaElectoralAnio }) {
  if (anio.candidaturas.length === 0) return <p>Sin candidaturas cargadas para este año.</p>;
  return agruparPor(anio.candidaturas, (c) => c.cargo).map(([cargo, items]) => (
    <section key={cargo}>
      <h3>
        {cargo === FORMULA ? "Fórmula presidencial" : (CARGOS_LEGISLATIVOS[cargo] ?? tituloDesdeMayusculas(cargo))}
      </h3>
      {cargo === FORMULA ? (
        <ul className="lista-nombres">
          {items.map((c) => (
            <Candidatura key={c.id} c={c} />
          ))}
        </ul>
      ) : (
        agruparPor(items, (c) => nombreDistrito(c.distrito)).map(([distrito, personas]) => (
          <details key={distrito} className="desplegable">
            <summary>
              {distrito} <span className="texto-secundario">{personas.length}</span>
            </summary>
            <ol className="lista-nombres">
              {personas.map((c) => (
                <Candidatura key={c.id} c={c} />
              ))}
            </ol>
          </details>
        ))
      )}
    </section>
  ));
}

function Historial({ anios, inicial, color }: { anios: ListaElectoralAnio[]; inicial?: number; color: string }) {
  const [abierto, setAbierto] = useState<number | null>(inicial ?? null);
  if (anios.length === 0) return <p className="texto-secundario">Todavía no cargamos candidaturas de este partido.</p>;
  return (
    <>
      <p className="texto-secundario">Fuente: Cámara Nacional Electoral.</p>
      <ol className="linea-tiempo">
        {anios.map((a) => {
          const desplegado = a.anio === abierto;
          const datos = [
            a.tipo === "PRESIDENCIAL" ? "Presidencial" : "Legislativa",
            a.ganoPresidencia && "ganó la presidencia",
            a.esOficialismo && "gobernaba",
          ].filter(Boolean);
          return (
            <li
              key={a.anio}
              className={`hito ${a.ganoPresidencia ? "hito--presidencial" : ""} ${desplegado ? "hito--abierto" : ""}`}
              style={{ "--antes": color, "--despues": color } as CSSProperties}
            >
              <span className="hito__anio">{a.anio}</span>
              <span className="hito__marca" />
              <div className="hito__tarjeta">
                <button
                  type="button"
                  className="hito__cabecera"
                  aria-expanded={desplegado}
                  onClick={() => setAbierto(desplegado ? null : a.anio)}
                >
                  <span>
                    <span className="hito__titulo">{datos.join(" · ")}</span>
                    <span className="hito__detalle">
                      {a.candidaturas.length} {a.candidaturas.length === 1 ? "candidatura" : "candidaturas"}
                    </span>
                  </span>
                  <Icono nombre="desplegar" />
                </button>
                {desplegado && (
                  <div className="hito__panel">
                    <DetalleAnio anio={a} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

export function PartidoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const anio = Number(params.get("anio")) || undefined;

  const { data: partido } = useQuery({
    queryKey: ["partido", id],
    queryFn: () => apiClient.obtenerPartido(id!),
    enabled: !!id,
  });
  const { data: anios } = useQuery({
    queryKey: ["lista-electoral-completa-partido", id],
    queryFn: () => apiClient.obtenerListaElectoralCompleta(id!),
    enabled: !!id,
  });
  const { data: propuestas } = useQuery({
    queryKey: ["propuestas-partido", id],
    queryFn: () => apiClient.listarPropuestas({ partidoId: id! }),
    enabled: !!id,
  });

  if (!partido || !anios || !propuestas) return <p className="pagina-cargando">Cargando…</p>;

  const enCamara = (camara: string) => partido.legisladores.filter((l) => l.legislador.camara === camara).length;
  const color = partido.colorHex ?? "var(--color-borde)";
  const ganadas = anios.filter((a) => a.ganoPresidencia).length;
  const cifras = [
    { valor: enCamara("DIPUTADOS"), texto: "en Diputados" },
    { valor: enCamara("SENADO"), texto: "en el Senado" },
    { valor: anios.length, texto: anios.length === 1 ? "elección" : "elecciones" },
    { valor: ganadas, texto: ganadas === 1 ? "presidencia ganada" : "presidencias ganadas" },
  ].filter((c) => c.valor > 0);

  return (
    <div key={partido.id}>
      <header className="portada" style={{ "--partido": color } as CSSProperties}>
        <ChipPartido partido={partido} />
        <H1>{partido.nombre}</H1>
        {partido.descripcion && <p>{partido.descripcion}</p>}
        <dl className="cifras">
          {cifras.map((c) => (
            <div key={c.texto}>
              <dd>{c.valor}</dd>
              <dt>{c.texto}</dt>
            </div>
          ))}
        </dl>
      </header>

      <Pestanas
        inicial={anio ? "elecciones" : propuestas.length > 0 ? "propuestas" : "congreso"}
        pestanas={[
          {
            id: "propuestas",
            titulo: "Propuestas",
            cantidad: propuestas.length,
            contenido: <BloquePropuestas propuestas={propuestas} />,
          },
          {
            id: "congreso",
            titulo: "En el Congreso",
            cantidad: partido.legisladores.length,
            contenido:
              partido.legisladores.length === 0 ? (
                <p className="texto-secundario">No tenemos legisladores en ejercicio asociados a este partido.</p>
              ) : (
                <ul className="grilla-filas">
                  {partido.legisladores.map(({ legislador, conteoVotos }) => (
                    <li key={legislador.id}>
                      <Link to={`/legislatura/legisladores/${legislador.id}`} className="fila-voto">
                        <span className="fila-voto__contenido">
                          <strong>{nombreLegible(legislador.nombreCompleto)}</strong>
                          <span className="texto-secundario">
                            {NOMBRE_CAMARA[legislador.camara]}
                            {legislador.distrito && ` · ${nombreDistrito(legislador.distrito)}`}
                          </span>
                          {conteoVotos.AFIRMATIVO + conteoVotos.NEGATIVO + conteoVotos.AUSENTE > 0 && (
                            <span className="texto-secundario">
                              {conteoVotos.AFIRMATIVO} a favor, {conteoVotos.NEGATIVO} en contra, {conteoVotos.AUSENTE}{" "}
                              {conteoVotos.AUSENTE === 1 ? "ausencia" : "ausencias"}
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ),
          },
          {
            id: "elecciones",
            titulo: "Elecciones",
            cantidad: anios.length,
            contenido: <Historial anios={anios} inicial={anio ?? anios[0]?.anio} color={color} />,
          },
        ]}
      />
    </div>
  );
}

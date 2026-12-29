import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";
import { ChipPartido } from "../components/ChipPartido";
import { nombreDistrito, nombreLegible, tituloDesdeMayusculas } from "@civitas/shared";
import { BotonFavorito } from "../components/BotonFavorito";

export function MisFavoritosPage() {
  const { data, isLoading, isError } = useQuery({
    throwOnError: false,
    queryKey: ["favoritos-completos"],
    queryFn: () => apiClient.obtenerFavoritos(),
  });

  if (isError) return <p className="pagina-cargando">No se pudieron cargar tus favoritos.</p>;
  if (isLoading || !data) return <p className="pagina-cargando">Cargando…</p>;

  return (
    <div>
      <H1>Mis favoritos</H1>

      <h2>Candidatos ({data.candidatos.length})</h2>
      {data.candidatos.length === 0 ? (
        <p className="texto-secundario">Todavía no marcaste ningún candidato como favorito.</p>
      ) : (
        <div className="grilla-tarjetas">
          {data.candidatos.map((c) => (
            <Link
              key={c.id}
              to={c.legisladorId ? `/legislatura/legisladores/${c.legisladorId}` : `/candidatos/${c.id}`}
              className="tarjeta tarjeta--clickeable"
            >
              <ChipPartido partido={c.partido} />
              <h3>
                {c.nombre} {c.apellido}
              </h3>
              <BotonFavorito tipo="candidato" id={c.id} />
            </Link>
          ))}
        </div>
      )}

      <h2 style={{ marginTop: "2rem" }}>Legisladores ({data.legisladores.length})</h2>
      {data.legisladores.length === 0 ? (
        <p className="texto-secundario">
          Todavía no seguís a ningún legislador. Marcá la estrella en su ficha para recibir un aviso cuando vote.
        </p>
      ) : (
        <div className="grilla-tarjetas">
          {data.legisladores.map((l) => (
            <Link key={l.id} to={`/legislatura/legisladores/${l.id}`} className="tarjeta tarjeta--clickeable">
              <h3>
                {nombreLegible(l.nombreCompleto)} <BotonFavorito tipo="legislador" id={l.id} />
              </h3>
              <p className="texto-secundario">
                {l.camara === "SENADO" ? "Senado" : "Diputados"} ·{" "}
                {tituloDesdeMayusculas(l.bloqueActual ?? "Sin bloque")} ·{" "}
                {l.distrito ? nombreDistrito(l.distrito) : "Provincia sin datos"}
              </p>
            </Link>
          ))}
        </div>
      )}

      <h2 style={{ marginTop: "2rem" }}>Propuestas ({data.propuestas.length})</h2>
      {data.propuestas.length === 0 ? (
        <p className="texto-secundario">Todavía no marcaste ninguna propuesta como favorita.</p>
      ) : (
        <div className="grilla-tarjetas">
          {data.propuestas.map((p) => (
            <article key={p.id} className="tarjeta">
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
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

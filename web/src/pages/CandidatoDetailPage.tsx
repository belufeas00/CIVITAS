import { useQuery } from "@tanstack/react-query";
import type { CSSProperties } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { BloquePropuestas } from "../components/BloquePropuestas";
import { BotonFavorito } from "../components/BotonFavorito";
import { ChipPartido } from "../components/ChipPartido";
import { Eventos } from "../components/Eventos";
import { H1 } from "../components/H1";
import { Historial } from "../components/Historial";
import { Pestanas } from "../components/Pestanas";
import { apiClient } from "../lib/apiClient";

export function CandidatoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: candidato } = useQuery({
    queryKey: ["candidato", id],
    queryFn: () => apiClient.obtenerCandidato(id!),
    enabled: !!id,
  });
  const { data: propuestas } = useQuery({
    queryKey: ["propuestas-partido", candidato?.partido.id],
    queryFn: () => apiClient.listarPropuestas({ partidoId: candidato!.partido.id }),
    enabled: !!candidato,
  });
  const { data: eventos } = useQuery({
    queryKey: ["eventos", { candidatoId: id }, 10],
    queryFn: () => apiClient.listarActividades({ candidatoId: id, porPagina: 10 }),
    enabled: !!id,
    throwOnError: false,
  });

  const { data: persona } = useQuery({
    queryKey: ["persona", id],
    queryFn: () => apiClient.obtenerPersona(id!),
    enabled: !!id,
    throwOnError: false,
    retry: false,
  });

  if (candidato?.legisladorId) return <Navigate to={`/legislatura/legisladores/${candidato.legisladorId}`} replace />;
  if (!candidato || !propuestas) return <p className="pagina-cargando">Cargando…</p>;
  const actuales = persona?.cargosPublicos.filter((c) => !c.hasta) ?? [];

  return (
    <div key={candidato.id}>
      <header className="portada" style={{ "--partido": candidato.partido.colorHex ?? "" } as CSSProperties}>
        {candidato.fotoUrl && (
          <img
            src={candidato.fotoUrl}
            alt={`Foto de ${candidato.nombre} ${candidato.apellido}`}
            className="foto-candidato"
          />
        )}
        <Link to={`/partidos/${candidato.partido.id}`} aria-label={`Partido: ${candidato.partido.nombre}`}>
          <ChipPartido partido={candidato.partido} />
        </Link>
        <H1 titulo={`${candidato.nombre} ${candidato.apellido}`}>
          {candidato.nombre} {candidato.apellido}
          <BotonFavorito tipo="candidato" id={candidato.id} />
        </H1>
        {actuales.length > 0 && (
          <p>
            Hoy: <strong>{actuales.map((c) => c.cargo).join(" · ")}</strong>
          </p>
        )}
        {candidato.biografia && <p>{candidato.biografia}</p>}
        {candidato.companeroFormula && (
          <p className="texto-secundario">
            Vice: <strong>{candidato.companeroFormula}</strong>
            {candidato.companeroFormulaBiografia && `. ${candidato.companeroFormulaBiografia}`}
          </p>
        )}
      </header>
      <Pestanas
        pestanas={[
          {
            id: "propuestas",
            titulo: "Propuestas",
            cantidad: propuestas.length,
            contenido: <BloquePropuestas propuestas={propuestas} />,
          },
          ...(persona ? [{ id: "trayectoria", titulo: "Trayectoria", contenido: <Historial {...persona} /> }] : []),
          ...(eventos?.total
            ? [
                {
                  id: "eventos",
                  titulo: "Eventos",
                  cantidad: eventos.total,
                  contenido: <Eventos candidatoId={candidato.id} sinTitulo />,
                },
              ]
            : []),
        ]}
      />
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ChipPartido } from "../components/ChipPartido";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";

export function PartidosPage() {
  const { data: partidos, isLoading } = useQuery({ queryKey: ["partidos"], queryFn: () => apiClient.listarPartidos() });
  return (
    <div>
      <H1>Partidos</H1>
      <p className="texto-secundario">
        Entrá a cada partido para ver sus propuestas, sus integrantes en el Congreso y las elecciones en las que
        compitió.
      </p>
      {isLoading && <p>Cargando…</p>}
      {partidos?.length === 0 && <p>Todavía no hay partidos cargados.</p>}
      <div className="grilla-tarjetas">
        {partidos?.map((p) => (
          <Link key={p.id} to={`/partidos/${p.id}`} className="tarjeta tarjeta--clickeable">
            <ChipPartido partido={p} />
            <h3>{p.nombre}</h3>
            {p.descripcion && <p className="recorte">{p.descripcion}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}

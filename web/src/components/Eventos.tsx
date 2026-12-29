import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { apiClient } from "../lib/apiClient";
import { ListaActividades } from "./ListaActividades";

export function Eventos({ sinTitulo, ...filtro }: { eleccionId?: string; candidatoId?: string; sinTitulo?: boolean }) {
  const [porPagina, setPorPagina] = useState(10);
  const { data } = useQuery({
    queryKey: ["eventos", filtro, porPagina],
    queryFn: () => apiClient.listarActividades({ ...filtro, porPagina }),
    placeholderData: (anterior) => anterior,
    throwOnError: false,
  });
  if (!data?.actividades.length) return null;
  return (
    <section>
      {!sinTitulo && <h2>Eventos</h2>}
      <ListaActividades actividades={data.actividades} vacio="" />
      {porPagina < 50 && data.total > porPagina && (
        <button className="boton" onClick={() => setPorPagina(50)}>
          Ver más ({data.total} en total)
        </button>
      )}
    </section>
  );
}

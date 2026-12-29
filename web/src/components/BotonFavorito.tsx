import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../lib/apiClient";
import { useAppSelector } from "../store/hooks";

export function BotonFavorito({ tipo, id }: { tipo: "candidato" | "propuesta" | "legislador"; id: string }) {
  const status = useAppSelector((s) => s.auth.status);
  const queryClient = useQueryClient();

  const { data: favoritos } = useQuery({
    queryKey: ["favoritos-ids"],
    queryFn: () => apiClient.obtenerFavoritosIds(),
    enabled: status === "listo",
    throwOnError: false,
  });

  const idsPorTipo = {
    candidato: favoritos?.candidatoIds,
    propuesta: favoritos?.propuestaIds,
    legislador: favoritos?.legisladorIds,
  };
  const esFavorito = idsPorTipo[tipo]?.includes(id) ?? false;

  const mutation = useMutation({
    mutationFn: () => {
      if (tipo === "candidato") {
        return esFavorito ? apiClient.quitarFavoritoCandidato(id) : apiClient.marcarFavoritoCandidato(id);
      }
      if (tipo === "legislador") {
        return esFavorito ? apiClient.quitarLegisladorFavorito(id) : apiClient.marcarLegisladorFavorito(id);
      }
      return esFavorito ? apiClient.quitarFavoritoPropuesta(id) : apiClient.marcarFavoritoPropuesta(id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favoritos-ids"] }),
  });

  if (status !== "listo") return null;

  return (
    <button
      type="button"
      className={`boton-favorito ${esFavorito ? "boton-favorito--activo" : ""}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        mutation.mutate();
      }}
      disabled={mutation.isPending}
      title={esFavorito ? "Quitar de favoritos" : "Agregar a favoritos"}
      aria-label={esFavorito ? "Quitar de favoritos" : "Agregar a favoritos"}
    >
      {esFavorito ? "★" : "☆"}
    </button>
  );
}

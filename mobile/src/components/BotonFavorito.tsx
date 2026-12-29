import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Text, TouchableOpacity } from "react-native";
import { useAuth } from "../features/auth/AuthContext";
import { apiClient } from "../lib/apiClient";
import { colors } from "../theme";

export function BotonFavorito({ tipo, id }: { tipo: "candidato" | "propuesta" | "legislador"; id: string }) {
  const { status } = useAuth();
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
    <TouchableOpacity onPress={() => mutation.mutate()} disabled={mutation.isPending} hitSlop={8}>
      <Text style={{ fontSize: 18, color: esFavorito ? "#d4af37" : colors.textoSecundario, marginLeft: 8 }}>
        {esFavorito ? "★" : "☆"}
      </Text>
    </TouchableOpacity>
  );
}

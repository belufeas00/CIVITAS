import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Cargando, Pagina } from "../components/Ficha";
import { VotacionInfo } from "../components/VotacionInfo";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "VotacionDetalle">;

export function VotacionDetalleScreen({ route, navigation }: Props) {
  const { camara, actaId } = route.params;
  const { data: votacion } = useQuery({
    queryKey: ["votacion", camara, actaId],
    queryFn: () => apiClient.obtenerVotacion(camara, actaId),
  });
  if (!votacion) return <Cargando />;
  return (
    <Pagina>
      <VotacionInfo
        votacion={votacion}
        onLegislador={(legisladorId) => navigation.push("LegisladorDetalle", { legisladorId })}
      />
    </Pagina>
  );
}

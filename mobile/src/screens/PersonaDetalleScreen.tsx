import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Cargando, Pagina, Portada } from "../components/Ficha";
import { Historial } from "../components/Historial";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "PersonaDetalle">;

export function PersonaDetalleScreen({ route, navigation }: Props) {
  const { personaId } = route.params;
  const { data: persona } = useQuery({
    queryKey: ["persona", personaId],
    queryFn: () => apiClient.obtenerPersona(personaId),
  });
  if (!persona) return <Cargando />;
  return (
    <Pagina>
      <Portada color={colors.primario} titulo={persona.nombre} />
      <Historial {...persona} onOrganismo={(organismoId) => navigation.navigate("OrganismoDetalle", { organismoId })} />
    </Pagina>
  );
}

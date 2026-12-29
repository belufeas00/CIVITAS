import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Cronologia } from "../components/Cronologia";
import { Pagina } from "../components/Ficha";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Historia">;

export function HistoriaScreen({ navigation }: Props) {
  const { data: elecciones } = useQuery({ queryKey: ["elecciones"], queryFn: () => apiClient.listarElecciones() });
  const { data: portada } = useQuery({
    queryKey: ["portada"],
    queryFn: () => apiClient.obtenerPortada(),
    throwOnError: false,
  });
  return (
    <Pagina>
      <Cronologia elecciones={elecciones} portada={portada} navigation={navigation} />
    </Pagina>
  );
}

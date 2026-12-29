import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { FlatList, StyleSheet, Text, TouchableOpacity } from "react-native";
import { ChipPartido, estilos as ficha } from "../components/Ficha";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Partidos">;

export function PartidosScreen({ navigation }: Props) {
  const { data: partidos, isLoading } = useQuery({
    queryKey: ["partidos"],
    queryFn: () => apiClient.listarPartidos(),
  });

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.fondo }}
      contentContainerStyle={{ padding: espaciado.lg }}
      data={partidos ?? []}
      keyExtractor={(p) => p.id}
      ListHeaderComponent={
        isLoading ? (
          <Text>Cargando…</Text>
        ) : (
          <Text style={{ color: colors.textoSecundario, marginBottom: espaciado.md }}>
            Entrá a cada partido para ver sus propuestas, sus integrantes en el Congreso y las elecciones en las que
            compitió.
          </Text>
        )
      }
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => navigation.navigate("PartidoDetalle", { partidoId: item.id })}>
          <Tarjeta>
            <ChipPartido partido={item} />
            <Text style={estilos.nombre}>{item.nombre}</Text>
            {item.descripcion && (
              <Text style={ficha.secundario} numberOfLines={3}>
                {item.descripcion}
              </Text>
            )}
          </Tarjeta>
        </TouchableOpacity>
      )}
    />
  );
}

const estilos = StyleSheet.create({
  nombre: { fontSize: 17, lineHeight: 23, fontWeight: "700", color: colors.texto, marginTop: 6 },
});

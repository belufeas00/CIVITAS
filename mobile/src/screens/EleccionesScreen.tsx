import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AvisoSugerencia } from "../components/AvisoSugerencia";
import { Cronologia } from "../components/Cronologia";
import { Enlace } from "../components/Ficha";
import { Pie, PortadaIlustrada } from "../components/Fondos";
import { Icono } from "../components/Icono";
import { PortadaInicio } from "../components/PortadaInicio";
import { apiClient } from "../lib/apiClient";
import { irA } from "../lib/portada";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado, fuenteTitulos } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Elecciones">;

export function EleccionesScreen({ navigation }: Props) {
  const { bottom } = useSafeAreaInsets();
  const { data: elecciones } = useQuery({
    queryKey: ["elecciones"],
    queryFn: () => apiClient.listarElecciones(),
  });
  const { data: portada } = useQuery({
    queryKey: ["portada"],
    queryFn: () => apiClient.obtenerPortada(),
    throwOnError: false,
  });

  return (
    <View style={estilos.contenedor}>
      <ScrollView contentContainerStyle={[estilos.contenido, { paddingBottom: bottom + 24 }]}>
        <PortadaIlustrada />
        <Pressable onPress={() => navigation.navigate("Buscar")} accessibilityRole="search" style={estilos.buscador}>
          <Icono nombre="buscar" color={colors.primario} />
          <Text style={estilos.buscadorTexto}>Buscar personas, leyes, partidos…</Text>
        </Pressable>
        {portada && <PortadaInicio portada={portada} alAbrir={(id) => navigation.navigate("Guia", { id })} />}

        <Text style={estilos.titulo} accessibilityRole="header">
          Elecciones argentinas
        </Text>
        <Cronologia elecciones={elecciones} portada={portada} navigation={navigation} />
        <Pie>
          <Enlace texto="De dónde salen los datos" onPress={() => navigation.navigate("Fuentes")} />
        </Pie>
      </ScrollView>
      {portada && (
        <AvisoSugerencia sugerencias={portada.sugerencias} alElegir={(d) => irA(navigation, d, elecciones)} />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.fondo },
  contenido: { padding: espaciado.lg, width: "100%", maxWidth: 760, alignSelf: "center" },
  buscador: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaciado.sm,
    minHeight: 48,
    marginBottom: espaciado.xl,
    paddingHorizontal: espaciado.md,
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    backgroundColor: colors.superficie,
  },
  buscadorTexto: { flexShrink: 1, fontSize: 15, color: colors.textoSecundario },
  titulo: {
    fontSize: 22,
    lineHeight: 28,
    marginTop: espaciado.xl,
    fontFamily: fuenteTitulos,
    fontWeight: "700",
    color: colors.marino,
  },
});

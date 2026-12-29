import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { nombreDistrito, nombreLegible, tituloDesdeMayusculas } from "@civitas/shared";
import { Chips, estilos as ficha } from "../components/Ficha";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Legisladores">;
type FiltroCamara = "" | "DIPUTADOS" | "SENADO";

const NOMBRE_CAMARA: Record<string, string> = {
  DIPUTADOS: "Diputados",
  SENADO: "Senado",
};

const OPCIONES_CAMARA: { valor: FiltroCamara; label: string }[] = [
  { valor: "", label: "Todas" },
  { valor: "DIPUTADOS", label: "Diputados" },
  { valor: "SENADO", label: "Senado" },
];

export function LegisladoresScreen({ navigation }: Props) {
  const [camara, setCamara] = useState<FiltroCamara>("");
  const [bloque, setBloque] = useState("");
  const [distrito, setDistrito] = useState("");

  const { data: legisladores, isLoading } = useQuery({
    queryKey: ["legisladores", camara, bloque, distrito],
    queryFn: () =>
      apiClient.listarLegisladores({
        camara: camara || undefined,
        bloque: bloque || undefined,
        distrito: distrito || undefined,
      }),
  });

  return (
    <View style={estilos.contenedor}>
      <View style={{ padding: espaciado.lg, paddingBottom: 0 }}>
        <Text style={estilos.secundario}>
          Diputados y senadores nacionales, de hoy y de antes, con todo lo que votaron.
        </Text>
        <View style={estilos.filaCamaras}>
          <Chips opciones={OPCIONES_CAMARA} elegidos={[camara]} onElegir={setCamara} />
        </View>
        <TextInput
          style={[ficha.input, { marginBottom: espaciado.sm }]}
          placeholderTextColor={colors.textoSecundario}
          placeholder="Bloque"
          value={bloque}
          onChangeText={setBloque}
        />
        <TextInput
          style={[ficha.input, { marginBottom: espaciado.sm }]}
          placeholderTextColor={colors.textoSecundario}
          placeholder="Provincia"
          value={distrito}
          onChangeText={setDistrito}
        />
      </View>
      {isLoading && <Text style={{ padding: espaciado.lg }}>Cargando…</Text>}
      <FlatList
        data={legisladores ?? []}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ padding: espaciado.lg }}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => navigation.navigate("LegisladorDetalle", { legisladorId: item.id })}>
            <Tarjeta>
              <Text style={estilos.titulo}>{nombreLegible(item.nombreCompleto)}</Text>
              <Text style={estilos.secundario}>
                {NOMBRE_CAMARA[item.camara]} ·{" "}
                {item.bloqueActual ? tituloDesdeMayusculas(item.bloqueActual) : "Bloque sin datos"} ·{" "}
                {item.distrito ? nombreDistrito(item.distrito) : "Provincia sin datos"}
              </Text>
            </Tarjeta>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.fondo },
  titulo: { fontSize: 16, fontWeight: "700", color: colors.texto },
  secundario: { color: colors.textoSecundario, marginTop: 4, marginBottom: espaciado.sm },
  filaCamaras: { flexDirection: "row", gap: espaciado.sm, marginBottom: espaciado.sm },
});

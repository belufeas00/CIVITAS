import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { ChipPartido, Chips, estilos as ficha } from "../components/Ficha";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Comparador">;

export function ComparadorScreen({ route }: Props) {
  const { eleccionId, candidatoIds } = route.params;

  const [temaIds, setTemaIds] = useState<string[]>([]);
  const { data: temas } = useQuery({ queryKey: ["temas"], queryFn: () => apiClient.listarTemas() });

  const { data: resultado, isLoading } = useQuery({
    queryKey: ["comparador", eleccionId, candidatoIds, temaIds],
    queryFn: () => apiClient.comparar({ eleccionId, candidatoIds, temaIds: temaIds.length > 0 ? temaIds : undefined }),
    placeholderData: keepPreviousData,
  });

  if (isLoading) return <Text style={{ padding: espaciado.lg }}>Cargando…</Text>;
  if (!resultado) return null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.fondo }} contentContainerStyle={{ padding: espaciado.lg }}>
      <Text style={[ficha.secundario, { marginBottom: espaciado.md }]}>
        Elegí uno o más temas para ver solo esos, o dejalos todos.
      </Text>
      <View style={{ marginBottom: espaciado.lg }}>
        <Chips
          deslizable
          opciones={(temas ?? []).map((t) => ({ valor: t.id, label: t.nombre }))}
          elegidos={temaIds}
          onElegir={(id) => setTemaIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))}
        />
      </View>
      {resultado.filas.map((fila) => (
        <View key={fila.tema.id} style={{ marginBottom: espaciado.lg }}>
          <Text style={estilos.tema}>{fila.tema.nombre}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {fila.celdas.map((celda) => {
              const candidato = resultado.candidatos.find((c) => c.id === celda.candidatoId);
              return (
                <Tarjeta key={celda.candidatoId} style={estilos.columna}>
                  {candidato && (
                    <>
                      <ChipPartido partido={candidato.partido} />
                      <Text style={estilos.nombreCandidato}>
                        {candidato.nombre} {candidato.apellido}
                      </Text>
                    </>
                  )}
                  {celda.propuestas.length === 0 && <Text style={ficha.secundario}>Sin propuestas cargadas</Text>}
                  {celda.propuestas.map((p) => (
                    <View key={p.id} style={{ marginTop: espaciado.sm }}>
                      <Text style={ficha.fuerte}>{p.titulo}</Text>
                      <Text style={ficha.texto}>{p.descripcionResumida}</Text>
                    </View>
                  ))}
                </Tarjeta>
              );
            })}
          </ScrollView>
        </View>
      ))}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tema: { fontSize: 19, fontWeight: "700", marginBottom: espaciado.sm, color: colors.texto },
  columna: { width: 270, marginRight: espaciado.md },
  nombreCandidato: { fontSize: 16, fontWeight: "700", color: colors.texto, marginTop: 6 },
});

import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { BotonFavorito } from "../components/BotonFavorito";
import { nombreLegible, tituloDesdeMayusculas } from "@civitas/shared";
import { ChipPartido } from "../components/Ficha";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Favoritos">;

export function FavoritosScreen({ navigation }: Props) {
  const { data, isLoading } = useQuery({
    queryKey: ["favoritos-completos"],
    queryFn: () => apiClient.obtenerFavoritos(),
  });

  if (isLoading || !data) return <Text style={{ padding: espaciado.lg }}>Cargando…</Text>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.fondo }} contentContainerStyle={{ padding: espaciado.lg }}>
      <Text style={{ fontSize: 18, fontWeight: "800", color: colors.texto }}>
        Candidatos ({data.candidatos.length})
      </Text>
      {data.candidatos.length === 0 ? (
        <Text style={{ color: colors.textoSecundario, marginTop: espaciado.sm }}>
          Todavía no marcaste ningún candidato como favorito.
        </Text>
      ) : (
        data.candidatos.map((c) => (
          <TouchableOpacity
            key={c.id}
            onPress={() =>
              c.legisladorId
                ? navigation.navigate("LegisladorDetalle", { legisladorId: c.legisladorId })
                : navigation.navigate("CandidatoDetalle", { candidatoId: c.id })
            }
          >
            <Tarjeta style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View>
                <ChipPartido partido={c.partido} />
                <Text style={{ fontWeight: "700", color: colors.texto }}>
                  {c.nombre} {c.apellido}
                </Text>
              </View>
              <BotonFavorito tipo="candidato" id={c.id} />
            </Tarjeta>
          </TouchableOpacity>
        ))
      )}

      <Text style={{ fontSize: 18, fontWeight: "800", color: colors.texto, marginTop: espaciado.lg }}>
        Legisladores ({data.legisladores.length})
      </Text>
      {data.legisladores.length === 0 ? (
        <Text style={{ color: colors.textoSecundario, marginTop: espaciado.sm }}>
          Todavía no seguís a ningún legislador. Tocá la estrella en su ficha para recibir un aviso cuando vote.
        </Text>
      ) : (
        data.legisladores.map((l) => (
          <TouchableOpacity key={l.id} onPress={() => navigation.navigate("LegisladorDetalle", { legisladorId: l.id })}>
            <Tarjeta style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "700", color: colors.texto }}>{nombreLegible(l.nombreCompleto)}</Text>
                <Text style={{ color: colors.textoSecundario, marginTop: 2 }}>
                  {l.camara === "SENADO" ? "Senado" : "Diputados"} ·{" "}
                  {tituloDesdeMayusculas(l.bloqueActual ?? "Sin bloque")}
                </Text>
              </View>
              <BotonFavorito tipo="legislador" id={l.id} />
            </Tarjeta>
          </TouchableOpacity>
        ))
      )}

      <Text style={{ fontSize: 18, fontWeight: "800", color: colors.texto, marginTop: espaciado.lg }}>
        Propuestas ({data.propuestas.length})
      </Text>
      {data.propuestas.length === 0 ? (
        <Text style={{ color: colors.textoSecundario, marginTop: espaciado.sm }}>
          Todavía no marcaste ninguna propuesta como favorita.
        </Text>
      ) : (
        data.propuestas.map((p) => (
          <Tarjeta key={p.id}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
              {p.temas.map((t) => (
                <Text
                  key={t.id}
                  style={{
                    backgroundColor: colors.primarioSuave,
                    color: colors.primario,
                    fontSize: 11,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 999,
                  }}
                >
                  {t.nombre}
                </Text>
              ))}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={{ fontWeight: "700", color: colors.texto }}>{p.titulo}</Text>
              <BotonFavorito tipo="propuesta" id={p.id} />
            </View>
            <Text style={{ color: colors.textoSecundario, marginTop: 2 }}>{p.descripcionResumida}</Text>
          </Tarjeta>
        ))
      )}
    </ScrollView>
  );
}

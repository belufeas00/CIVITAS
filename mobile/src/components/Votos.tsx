import { ETIQUETA_VOTO, type VotoValor } from "@civitas/shared";
import { StyleSheet, Text, View } from "react-native";
import { colors, espaciado } from "../theme";
import { estilos as ficha } from "./Ficha";

export const COLOR_VOTO: Record<VotoValor, string> = {
  AFIRMATIVO: "#0ca30c",
  NEGATIVO: "#d03b3b",
  ABSTENCION: "#fab219",
  AUSENTE: "#898781",
};
const CHIP: Record<VotoValor, { color: string; backgroundColor: string }> = {
  AFIRMATIVO: { color: "#15803d", backgroundColor: "#dcfce7" },
  NEGATIVO: { color: "#b91c1c", backgroundColor: "#fee2e2" },
  ABSTENCION: { color: "#854d0e", backgroundColor: "#fef9c3" },
  AUSENTE: { color: "#475569", backgroundColor: "#f1f5f9" },
};
const ETIQUETAS: [VotoValor, string, string][] = [
  ["AFIRMATIVO", "a favor", "a favor"],
  ["NEGATIVO", "en contra", "en contra"],
  ["ABSTENCION", "abstención", "abstenciones"],
  ["AUSENTE", "ausencia", "ausencias"],
];

export function ChipVoto({ voto }: { voto: VotoValor }) {
  return <Text style={[ficha.etiqueta, CHIP[voto]]}>{ETIQUETA_VOTO[voto]}</Text>;
}

export function BarraVotos({ conteo }: { conteo: Record<VotoValor, number> }) {
  const presentes = ETIQUETAS.filter(([v]) => conteo[v] > 0);
  if (presentes.length === 0) return null;
  return (
    <View>
      <View style={estilos.barra}>
        {presentes.map(([v]) => (
          <View key={v} style={{ flex: conteo[v], minWidth: 3, backgroundColor: COLOR_VOTO[v] }} />
        ))}
      </View>
      <View style={estilos.leyenda}>
        {presentes.map(([v, singular, plural]) => (
          <View key={v} style={estilos.item}>
            <View style={[estilos.punto, { backgroundColor: COLOR_VOTO[v] }]} />
            <Text style={{ color: colors.texto }}>
              <Text style={{ fontWeight: "700" }}>{conteo[v]}</Text> {conteo[v] === 1 ? singular : plural}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: "row", gap: 2, height: 10, borderRadius: 5, overflow: "hidden" },
  leyenda: { flexDirection: "row", flexWrap: "wrap", columnGap: espaciado.lg, rowGap: 4, marginTop: espaciado.sm },
  item: { flexDirection: "row", alignItems: "center", gap: 5 },
  punto: { width: 10, height: 10, borderRadius: 5 },
});

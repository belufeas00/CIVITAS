import {
  cajaHemiciclo,
  calcularAsientos,
  RADIO_PUNTO,
  type AsientoHemiciclo,
  type GrupoLeyendaHemiciclo,
} from "@civitas/shared";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { colors, espaciado } from "../theme";

export function Hemiciclo({ asientos, leyenda }: { asientos: AsientoHemiciclo[]; leyenda: GrupoLeyendaHemiciclo[] }) {
  const [activo, setActivo] = useState<AsientoHemiciclo | null>(null);
  const posiciones = calcularAsientos(asientos.length);
  const { minX, minY, ancho, alto } = cajaHemiciclo(posiciones);

  return (
    <View>
      <Svg width="100%" style={{ aspectRatio: ancho / alto }} viewBox={`${minX} ${minY} ${ancho} ${alto}`}>
        {posiciones.map((pos, i) => {
          const asiento = asientos[i];
          return (
            <Circle
              key={asiento.id}
              cx={pos.x}
              cy={pos.y}
              r={RADIO_PUNTO}
              fill={asiento.color}
              stroke={activo?.id === asiento.id ? colors.texto : colors.superficie}
              strokeWidth={activo?.id === asiento.id ? 2.5 : 2}
              onPress={() => setActivo(activo?.id === asiento.id ? null : asiento)}
            />
          );
        })}
      </Svg>
      <Text style={estilos.estado}>
        {activo ? activo.tooltip : `${asientos.length} bancas · tocá una para ver quién es`}
      </Text>
      <View style={estilos.leyenda}>
        {leyenda.map((g) => (
          <View key={g.etiqueta} style={estilos.itemLeyenda}>
            <View style={[estilos.puntoLeyenda, { backgroundColor: g.color }]} />
            <Text style={estilos.textoLeyenda}>
              {g.cantidad} {g.etiqueta}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  estado: { textAlign: "center", color: colors.textoSecundario, marginVertical: espaciado.sm },
  leyenda: { flexDirection: "row", flexWrap: "wrap", gap: espaciado.sm, justifyContent: "center" },
  itemLeyenda: { flexDirection: "row", alignItems: "center", gap: 4 },
  puntoLeyenda: { width: 10, height: 10, borderRadius: 999 },
  textoLeyenda: { fontSize: 12, color: colors.texto },
});

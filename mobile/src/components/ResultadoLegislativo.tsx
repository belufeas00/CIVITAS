import type { ItemActividadLegislativa } from "@civitas/shared";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { espaciado } from "../theme";
import { estilos as ficha } from "./Ficha";
import { Tarjeta } from "./Tarjeta";

export const ETIQUETA_ESTADO: Record<ItemActividadLegislativa["estado"], string> = {
  SANCIONADA: "Ley sancionada",
  MEDIA_SANCION_PENDIENTE_REVISORA: "Media sanción",
  VUELTA_A_ORIGEN_CON_MODIFICACIONES: "Volvió a origen",
  RECHAZADO_ESTE_ANIO: "Rechazado",
};
export const COLORES_ESTADO: Record<ItemActividadLegislativa["estado"], { fondo: string; texto: string }> = {
  SANCIONADA: { fondo: "#dcfce7", texto: "#15803d" },
  MEDIA_SANCION_PENDIENTE_REVISORA: { fondo: "#dbeafe", texto: "#1e3a8a" },
  VUELTA_A_ORIGEN_CON_MODIFICACIONES: { fondo: "#fef9c3", texto: "#854d0e" },
  RECHAZADO_ESTE_ANIO: { fondo: "#fee2e2", texto: "#b91c1c" },
};

export function ResultadoLegislativo({ item, onPress }: { item: ItemActividadLegislativa; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} accessibilityRole="button">
      <Tarjeta>
        <View style={estilos.fila}>
          <Text
            style={[
              ficha.etiqueta,
              { backgroundColor: COLORES_ESTADO[item.estado].fondo, color: COLORES_ESTADO[item.estado].texto },
            ]}
          >
            {ETIQUETA_ESTADO[item.estado]}
          </Text>
          <Text style={ficha.secundario}>
            {item.fecha ? new Date(item.fecha).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "Sin fecha"}
          </Text>
        </View>
        <Text style={ficha.fuerte} numberOfLines={3}>
          {item.titulo}
        </Text>
        {item.resumen && <Text style={ficha.texto}>{item.resumen}</Text>}
        {(item.numeroLey || item.votacion) && (
          <Text style={ficha.secundario}>
            {[
              item.numeroLey && `Ley ${item.numeroLey}`,
              item.votacion &&
                `Senado: ${item.votacion.votosAfirmativos} a favor, ${item.votacion.votosNegativos} en contra`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        )}
      </Tarjeta>
    </TouchableOpacity>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: espaciado.sm, marginBottom: 6 },
});

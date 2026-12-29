import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors, espaciado } from "../theme";

interface Props {
  titulo: string;
  onPress: () => void;
  variante?: "primario" | "secundario";
  disabled?: boolean;
  cargando?: boolean;
}

export function Boton({ titulo, onPress, variante = "primario", disabled, cargando }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || cargando}
      style={[
        estilos.base,
        variante === "primario" ? estilos.primario : estilos.secundario,
        (disabled || cargando) && estilos.deshabilitado,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={variante === "primario" ? "#fff" : colors.primario} />
      ) : (
        <Text style={variante === "primario" ? estilos.textoPrimario : estilos.textoSecundario}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    paddingVertical: espaciado.md,
    paddingHorizontal: espaciado.lg,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  primario: { backgroundColor: colors.primario },
  secundario: { backgroundColor: colors.superficie, borderWidth: 1, borderColor: colors.borde },
  deshabilitado: { opacity: 0.5 },
  textoPrimario: { color: "#fff", fontWeight: "600" },
  textoSecundario: { color: colors.primario, fontWeight: "600" },
});

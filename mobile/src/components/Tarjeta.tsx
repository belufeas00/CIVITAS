import { StyleSheet, View, type ViewProps } from "react-native";
import { colors, espaciado } from "../theme";

export function Tarjeta({ style, ...props }: ViewProps) {
  return <View style={[estilos.tarjeta, style]} {...props} />;
}

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.superficie,
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 6,
    padding: espaciado.lg,
    marginBottom: espaciado.md,
  },
});

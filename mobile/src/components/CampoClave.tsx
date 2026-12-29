import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, espaciado } from "../theme";

type Props = { etiqueta: string; valor: string; alCambiar: (valor: string) => void; nueva?: boolean };

export function CampoClave({ etiqueta, valor, alCambiar, nueva }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={estilos.campo}>
      <TextInput
        style={estilos.texto}
        placeholder={etiqueta}
        accessibilityLabel={etiqueta}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={nueva ? "new-password" : "current-password"}
        value={valor}
        onChangeText={alCambiar}
      />
      <Pressable
        onPress={() => setVisible(!visible)}
        accessibilityRole="button"
        accessibilityLabel={`${visible ? "Ocultar" : "Mostrar"} ${etiqueta.toLowerCase()}`}
        style={estilos.boton}
      >
        <Text style={estilos.botonTexto}>{visible ? "Ocultar" : "Mostrar"}</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    marginBottom: espaciado.md,
    backgroundColor: colors.superficie,
  },
  texto: { flex: 1, minWidth: 0, padding: espaciado.md },
  boton: { minHeight: 44, justifyContent: "center", paddingHorizontal: espaciado.md },
  botonTexto: { color: colors.primario, fontWeight: "600" },
});

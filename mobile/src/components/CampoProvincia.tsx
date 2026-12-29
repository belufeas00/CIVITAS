import { PROVINCIAS_PERFIL } from "@civitas/shared";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, espaciado, fuenteTitulos } from "../theme";
import { Boton } from "./Boton";
import { Icono } from "./Icono";

type Props = { valor: string; alCambiar: (valor: string) => void };

export function CampoProvincia({ valor, alCambiar }: Props) {
  const [abierto, setAbierto] = useState(false);
  const { top, bottom } = useSafeAreaInsets();
  const cerrar = () => setAbierto(false);
  return (
    <>
      <Pressable
        onPress={() => setAbierto(true)}
        accessibilityRole="button"
        accessibilityLabel={valor ? `Provincia: ${valor}` : "Elegí tu provincia"}
        style={estilos.campo}
      >
        <Text style={[estilos.valor, !valor && { color: colors.textoSecundario }]}>
          {valor || "Elegí tu provincia"}
        </Text>
        <Icono nombre="desplegar" tamano={18} color={colors.textoSecundario} />
      </Pressable>
      <Modal visible={abierto} transparent animationType="fade" onRequestClose={cerrar} statusBarTranslucent>
        <View style={[estilos.fondo, { paddingTop: top + espaciado.lg, paddingBottom: bottom + espaciado.lg }]}>
          <View style={estilos.lista} accessibilityViewIsModal>
            <Text style={estilos.titulo} accessibilityRole="header">
              Tu provincia
            </Text>
            <Text style={estilos.ayuda}>La de tu domicilio, donde te toca votar.</Text>
            <ScrollView>
              {PROVINCIAS_PERFIL.map((p) => (
                <Pressable
                  key={p}
                  onPress={() => {
                    alCambiar(p);
                    cerrar();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: p === valor }}
                  style={({ pressed }) => [estilos.opcion, pressed && { backgroundColor: colors.fondo }]}
                >
                  <Text style={[estilos.valor, p === valor && estilos.elegida]}>{p}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Boton titulo="Cancelar" variante="secundario" onPress={cerrar} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const estilos = StyleSheet.create({
  campo: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    padding: espaciado.md,
    marginBottom: espaciado.md,
    backgroundColor: colors.superficie,
  },
  valor: { flex: 1, color: colors.texto },
  elegida: { fontWeight: "700", color: colors.primario },
  fondo: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: espaciado.lg,
    backgroundColor: "rgba(18, 41, 74, 0.55)",
  },
  lista: {
    flexShrink: 1,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    padding: espaciado.lg,
    gap: espaciado.sm,
    borderRadius: 6,
    backgroundColor: colors.superficie,
  },
  titulo: { fontSize: 20, fontFamily: fuenteTitulos, fontWeight: "700", color: colors.marino },
  ayuda: { fontSize: 13, color: colors.textoSecundario },
  opcion: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: colors.borde,
  },
});

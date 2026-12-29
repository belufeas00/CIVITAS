import type { ReactNode } from "react";
import { ImageBackground, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, espaciado, fuenteTitulos } from "../theme";

export function PortadaIlustrada() {
  return (
    <ImageBackground
      source={require("../../assets/fondo-portada.webp")}
      style={estilos.portada}
      imageStyle={estilos.imagen}
    >
      <Text style={estilos.lema}>Información clara para votar con fundamentos</Text>
    </ImageBackground>
  );
}

export function Pie({ children }: { children?: ReactNode }) {
  return (
    <ImageBackground source={require("../../assets/fondo-pie.webp")} style={estilos.pie} imageStyle={estilos.imagen}>
      <Text style={estilos.textoPie}>CIVITAS es un proyecto académico. No es un sitio oficial del Estado.</Text>
      {children}
    </ImageBackground>
  );
}

export function PantallaCuenta({ children }: { children: ReactNode }) {
  return (
    <ImageBackground
      source={require("../../assets/fondo-cuenta.webp")}
      style={{ flex: 1, width: "100%" }}
      imageStyle={{ height: "100%" }}
    >
      <ScrollView contentContainerStyle={estilos.cuenta} keyboardShouldPersistTaps="handled">
        <View style={estilos.tarjeta}>{children}</View>
      </ScrollView>
    </ImageBackground>
  );
}

const estilos = StyleSheet.create({
  portada: { width: "100%", height: 220, padding: espaciado.lg, marginBottom: espaciado.xl },
  lema: { fontFamily: fuenteTitulos, fontSize: 19, lineHeight: 25, color: colors.marino },
  pie: { width: "100%", minHeight: 200, padding: espaciado.lg, marginTop: espaciado.xl },
  imagen: { height: "100%", borderRadius: 6 },
  textoPie: { fontSize: 14, lineHeight: 20, color: colors.marino },
  cuenta: { flexGrow: 1, justifyContent: "center", padding: espaciado.lg },
  tarjeta: {
    gap: espaciado.xs,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    padding: espaciado.xl,
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 6,
    backgroundColor: colors.superficie,
  },
});

import type { DestinoInterno, Sugerencia } from "@civitas/shared";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, espaciado } from "../theme";
import { Icono } from "./Icono";

const CLAVE = "civitas-sugerencia";
const ESPERA_MS = 6000;

type Guardado = { dia: string; indice: number };
type Props = { sugerencias: Sugerencia[]; alElegir: (destino: DestinoInterno) => void };

export function AvisoSugerencia({ sugerencias, alElegir }: Props) {
  const { bottom } = useSafeAreaInsets();
  const enPantalla = useIsFocused();
  const [indice, setIndice] = useState<number | null>(null);
  const cantidad = sugerencias.length;

  useEffect(() => {
    if (cantidad === 0 || !enPantalla) return;
    const espera = setTimeout(async () => {
      const hoy = new Date().toDateString();
      try {
        const anterior = JSON.parse((await AsyncStorage.getItem(CLAVE)) ?? "null") as Guardado | null;
        if (anterior?.dia === hoy) return;
        const siguiente = ((anterior?.indice ?? -1) + 1) % cantidad;
        await AsyncStorage.setItem(CLAVE, JSON.stringify({ dia: hoy, indice: siguiente }));
        setIndice(siguiente);
      } catch {}
    }, ESPERA_MS);
    return () => clearTimeout(espera);
  }, [cantidad, enPantalla]);

  const sugerencia = indice === null ? undefined : sugerencias[indice];
  if (!sugerencia) return null;
  return (
    <View style={[estilos.aviso, { bottom: bottom + espaciado.lg }]} accessibilityLiveRegion="polite">
      <Icono nombre={sugerencia.icono} color={colors.primario} tamano={24} />
      <View style={{ flex: 1 }}>
        <Text style={estilos.titulo}>{sugerencia.titulo}</Text>
        <Text style={estilos.texto}>{sugerencia.texto}</Text>
        <Pressable
          accessibilityRole="button"
          style={estilos.boton}
          onPress={() => {
            setIndice(null);
            alElegir(sugerencia.enlace.destino);
          }}
        >
          <Text style={estilos.botonTexto}>{sugerencia.enlace.texto}</Text>
        </Pressable>
      </View>
      <Pressable
        onPress={() => setIndice(null)}
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
        style={estilos.cerrar}
      >
        <Icono nombre="cerrar" color={colors.textoSecundario} />
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  aviso: {
    position: "absolute",
    left: espaciado.lg,
    right: espaciado.lg,
    maxWidth: 480,
    flexDirection: "row",
    gap: espaciado.md,
    padding: espaciado.lg,
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 14,
    backgroundColor: colors.superficie,
    elevation: 8,
    shadowColor: colors.texto,
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  titulo: { fontSize: 16, fontWeight: "700", color: colors.texto },
  texto: { fontSize: 14, lineHeight: 20, color: colors.textoSecundario, marginTop: 2 },
  boton: {
    alignSelf: "flex-start",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: espaciado.lg,
    borderRadius: 8,
    backgroundColor: colors.primario,
    marginTop: espaciado.md,
  },
  botonTexto: { color: "#fff", fontWeight: "600" },
  cerrar: { width: 44, height: 44, alignItems: "center", justifyContent: "center", marginTop: -12, marginRight: -12 },
});

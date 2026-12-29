import { signOut } from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icono } from "../components/Icono";
import { useAuth } from "../features/auth/AuthContext";
import { auth } from "../lib/firebase";
import { darDeBajaPush } from "../lib/push";
import { colors, espaciado } from "../theme";
import { SECCIONES, type Destino, type EnlaceSeccion } from "./secciones";

type Seccion = { titulo: string | null; enlaces: EnlaceSeccion[] };

const BUSCAR: Seccion = {
  titulo: null,
  enlaces: [{ destino: { pantalla: "Buscar" }, texto: "Buscar en CIVITAS", icono: "buscar" }],
};

const CUENTA: Seccion = {
  titulo: "Mi cuenta",
  enlaces: [
    { destino: { pantalla: "Favoritos" }, texto: "Favoritos", icono: "favoritos" },
    { destino: { pantalla: "Perfil" }, texto: "Mi perfil", icono: "perfil" },
  ],
};

interface Props {
  visible: boolean;
  actual: { pantalla: string; id?: string };
  onCerrar: () => void;
  onIr: (destino: Destino) => void;
}

export function MenuLateral({ visible, actual, onCerrar, onIr }: Props) {
  const { status, perfil } = useAuth();
  const { top, bottom } = useSafeAreaInsets();
  const ancho = Math.min(300, useWindowDimensions().width * 0.84);
  const avance = useRef(new Animated.Value(0)).current;
  const [montado, setMontado] = useState(visible);
  if (visible && !montado) setMontado(true);

  useEffect(() => {
    const animacion = Animated.timing(avance, { toValue: visible ? 1 : 0, duration: 200, useNativeDriver: true });
    animacion.start(({ finished }) => {
      if (finished && !visible) setMontado(false);
    });
    return () => animacion.stop();
  }, [avance, visible]);

  const conSesion = status === "listo" && !!perfil;
  const secciones = [BUSCAR, ...SECCIONES, ...(conSesion ? [CUENTA] : [])];

  return (
    <Modal visible={montado} transparent animationType="none" onRequestClose={onCerrar} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, estilos.fondo, { opacity: avance }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCerrar} accessibilityLabel="Cerrar menú" />
      </Animated.View>
      <Animated.View
        style={[
          estilos.panel,
          {
            width: ancho,
            transform: [{ translateX: avance.interpolate({ inputRange: [0, 1], outputRange: [ancho, 0] }) }],
          },
        ]}
      >
        <View style={{ height: top, backgroundColor: colors.marino }} />
        <Pressable onPress={onCerrar} style={estilos.cerrar} accessibilityRole="button" accessibilityLabel="Cerrar">
          <Icono nombre="cerrar" tamano={24} />
        </Pressable>
        <ScrollView contentContainerStyle={{ paddingHorizontal: espaciado.md, paddingBottom: bottom + espaciado.xl }}>
          {secciones.map((s) => (
            <View key={s.titulo ?? "buscar"} style={estilos.seccion}>
              {s.titulo && <Text style={estilos.titulo}>{s.titulo}</Text>}
              {s.enlaces.map((e) => {
                const { destino } = e;
                const activo =
                  actual.pantalla === destino.pantalla && (destino.pantalla !== "Guia" || actual.id === destino.id);
                return (
                  <Pressable
                    key={e.texto}
                    onPress={() => onIr(destino)}
                    accessibilityRole="link"
                    style={({ pressed }) => [estilos.enlace, (activo || pressed) && estilos.enlaceActivo]}
                  >
                    <Icono nombre={e.icono} color={activo ? colors.primario : colors.textoSecundario} />
                    <Text style={[estilos.texto, activo && estilos.textoActivo]}>{e.texto}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
          {conSesion && (
            <Pressable
              style={estilos.enlace}
              accessibilityRole="button"
              onPress={async () => {
                onCerrar();
                await darDeBajaPush();
                if (auth) await signOut(auth);
              }}
            >
              <Icono nombre="salir" color={colors.textoSecundario} />
              <Text style={estilos.texto}>Cerrar sesión</Text>
            </Pressable>
          )}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fondo: { backgroundColor: "rgba(18, 41, 74, 0.5)" },
  panel: { position: "absolute", top: 0, right: 0, bottom: 0, backgroundColor: colors.superficie },
  cerrar: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-end",
    margin: espaciado.xs,
  },
  seccion: { marginBottom: espaciado.lg },
  titulo: {
    color: colors.textoSecundario,
    fontSize: 13,
    fontWeight: "600",
    paddingHorizontal: espaciado.md,
    marginBottom: 4,
  },
  enlace: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaciado.md,
    minHeight: 48,
    paddingHorizontal: espaciado.md,
    borderRadius: 8,
  },
  enlaceActivo: { backgroundColor: colors.primarioSuave },
  texto: { fontSize: 16, color: colors.texto },
  textoActivo: { color: colors.primario, fontWeight: "600" },
});

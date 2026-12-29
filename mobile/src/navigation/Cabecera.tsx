import type { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bandera } from "../components/Bandera";
import { Icono } from "../components/Icono";
import { useAuth } from "../features/auth/AuthContext";
import { apiClient } from "../lib/apiClient";
import { colors, espaciado, fuenteTitulos } from "../theme";
import { MenuLateral } from "./MenuLateral";
import { rutaDe } from "./secciones";
import type { RootStackParamList } from "./types";

const BLANCO = "#fff";

function Campana({ onPress }: { onPress: () => void }) {
  const { data } = useQuery({
    queryKey: ["notificaciones-no-leidas"],
    queryFn: () => apiClient.contarNotificacionesNoLeidas(),
    refetchInterval: 60_000,
    throwOnError: false,
  });
  const cantidad = data?.noLeidas ?? 0;
  return (
    <Pressable
      onPress={onPress}
      style={estilos.icono}
      accessibilityRole="button"
      accessibilityLabel={cantidad > 0 ? `Notificaciones, ${cantidad} sin leer` : "Notificaciones"}
    >
      <Icono nombre="notificaciones" color={BLANCO} />
      {cantidad > 0 && <Text style={estilos.contador}>{cantidad}</Text>}
    </Pressable>
  );
}

export function Cabecera({ navigation, route, options, back }: NativeStackHeaderProps) {
  const { top } = useSafeAreaInsets();
  const { status, perfil, reintentar } = useAuth();
  const [menu, setMenu] = useState(false);
  const guia = route.name === "Guia" ? (route.params as RootStackParamList["Guia"]).id : undefined;
  const enInicio = route.name === "Elecciones";

  const sesion =
    status === "anonimo"
      ? { texto: "Ingresar", accion: () => navigation.navigate("Login") }
      : status === "sin-verificar"
        ? { texto: "Confirmar email", accion: () => navigation.navigate("VerificarEmail") }
        : status === "sin-perfil"
          ? { texto: "Completar perfil", accion: () => navigation.navigate("CompletarPerfil") }
          : status === "sin-conexion"
            ? { texto: "Reintentar", accion: () => void reintentar() }
            : null;

  return (
    <View style={[estilos.barra, { paddingTop: top }]}>
      <View style={estilos.fila}>
        {back && (
          <Pressable
            onPress={() => navigation.goBack()}
            style={estilos.icono}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <Icono nombre="volver" tamano={24} color={BLANCO} />
          </Pressable>
        )}
        {enInicio && (
          <View style={{ marginLeft: espaciado.md }}>
            <Bandera />
          </View>
        )}
        <Text
          style={[enInicio ? estilos.logo : estilos.titulo, !back && { marginLeft: espaciado.sm }]}
          numberOfLines={1}
        >
          {enInicio ? "CIVITAS" : options.title}
        </Text>
        {!enInicio && (
          <Pressable
            onPress={() => navigation.popToTop()}
            style={estilos.icono}
            accessibilityRole="button"
            accessibilityLabel="Home"
          >
            <Icono nombre="inicio" color={BLANCO} />
          </Pressable>
        )}
        {enInicio && sesion && (
          <Pressable onPress={sesion.accion} style={estilos.ingresar} accessibilityRole="button">
            <Text style={estilos.ingresarTexto}>{sesion.texto}</Text>
          </Pressable>
        )}
        {status === "listo" && !!perfil && <Campana onPress={() => navigation.navigate("Notificaciones")} />}
        <Pressable
          onPress={() => setMenu(true)}
          style={estilos.icono}
          accessibilityRole="button"
          accessibilityLabel="Abrir menú"
        >
          <Icono nombre="menu" tamano={24} color={BLANCO} />
        </Pressable>
      </View>
      <MenuLateral
        visible={menu}
        actual={{ pantalla: route.name, id: guia }}
        onCerrar={() => setMenu(false)}
        onIr={(destino) => {
          setMenu(false);
          const mismaGuia = destino.pantalla !== "Guia" || destino.id === guia;
          if (destino.pantalla !== route.name || !mismaGuia)
            navigation.reset({ index: 1, routes: [{ name: "Elecciones" }, rutaDe(destino)] });
        }}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { backgroundColor: colors.marino, borderBottomWidth: 3, borderBottomColor: colors.celeste },
  fila: { flexDirection: "row", alignItems: "center", height: 60, paddingHorizontal: espaciado.xs },
  logo: {
    flex: 1,
    fontFamily: fuenteTitulos,
    fontSize: 19,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.celeste,
  },
  titulo: { flex: 1, fontSize: 18, fontWeight: "700", color: BLANCO },
  icono: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  ingresar: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: espaciado.md,
    marginLeft: espaciado.xs,
    borderRadius: 8,
    backgroundColor: colors.celeste,
  },
  ingresarTexto: { color: colors.marino, fontWeight: "600" },
  contador: {
    position: "absolute",
    top: 2,
    right: 2,
    minWidth: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    overflow: "hidden",
    backgroundColor: colors.error,
    color: "#fff",
    fontSize: 11,
    lineHeight: 18,
    fontWeight: "700",
    textAlign: "center",
  },
});

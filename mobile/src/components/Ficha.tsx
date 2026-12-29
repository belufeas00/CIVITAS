import { colorDeTextoSobre, type PartidoPolitico } from "@civitas/shared";
import { useState, type ReactNode } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, espaciado, fuenteTitulos } from "../theme";
import { Icono } from "./Icono";

export function Pagina({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView style={estilos.fondo} contentContainerStyle={[estilos.pagina, { paddingBottom: bottom + 24 }]}>
      {children}
    </ScrollView>
  );
}

export function Cargando() {
  return <Text style={[estilos.secundario, { padding: espaciado.lg }]}>Cargando…</Text>;
}

export function Portada({
  color,
  titulo,
  accion,
  arriba,
  children,
}: {
  color: string | null | undefined;
  titulo: string;
  accion?: ReactNode;
  arriba?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <View style={[estilos.portada, { borderLeftColor: color ?? colors.borde }]}>
      {arriba}
      <View style={estilos.filaTitulo}>
        <Text style={estilos.titulo} accessibilityRole="header">
          {titulo}
        </Text>
        {accion}
      </View>
      {children}
    </View>
  );
}

export function ChipPartido({ partido }: { partido: Pick<PartidoPolitico, "nombre" | "siglas" | "colorHex"> }) {
  return (
    <Text
      style={[
        estilos.etiqueta,
        { backgroundColor: partido.colorHex ?? colors.textoSecundario, color: colorDeTextoSobre(partido.colorHex) },
      ]}
    >
      {partido.siglas ?? partido.nombre}
    </Text>
  );
}

export interface Pestana {
  id: string;
  titulo: string;
  cantidad?: number;
  contenido: ReactNode;
}

export function Pestanas({ pestanas, inicial }: { pestanas: Pestana[]; inicial?: string }) {
  const [elegida, setElegida] = useState(inicial);
  const actual = pestanas.find((p) => p.id === elegida) ?? pestanas[0];
  if (!actual) return null;
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={estilos.pestanas}>
        {pestanas.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => setElegida(p.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: p === actual }}
            style={[estilos.pestana, p === actual && { borderBottomColor: colors.primario }]}
          >
            <Text style={[estilos.pestanaTexto, p === actual && estilos.pestanaActiva]}>
              {p.titulo}
              {p.cantidad !== undefined && (
                <Text style={estilos.pestanaCantidad}> {p.cantidad.toLocaleString("es-AR")}</Text>
              )}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View key={actual.id}>{actual.contenido}</View>
    </>
  );
}

export function Chips<T extends string | number>({
  opciones,
  elegidos,
  onElegir,
  deslizable,
}: {
  opciones: { valor: T; label: string; color?: string | null }[];
  elegidos: T[];
  onElegir: (valor: T) => void;
  deslizable?: boolean;
}) {
  const chips = opciones.map((o) => {
    const activo = elegidos.includes(o.valor);
    return (
      <Pressable
        key={String(o.valor)}
        onPress={() => onElegir(o.valor)}
        accessibilityRole="button"
        accessibilityState={{ selected: activo }}
        style={[estilos.chip, activo && estilos.chipActivo]}
      >
        {o.color && <View style={[estilos.chipPunto, { backgroundColor: o.color }]} />}
        <Text style={[estilos.chipTexto, activo && { color: "#fff" }]}>{o.label}</Text>
      </Pressable>
    );
  });
  if (!deslizable) return <View style={estilos.chips}>{chips}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={estilos.chipsDeslizables}>
      <View style={[estilos.chips, { flexWrap: "nowrap", paddingHorizontal: espaciado.lg }]}>{chips}</View>
    </ScrollView>
  );
}

export function Desplegable({
  titulo,
  detalle,
  debajo,
  inicial = false,
  children,
}: {
  titulo: string;
  detalle?: string;
  debajo?: ReactNode;
  inicial?: boolean;
  children: ReactNode;
}) {
  const [abierto, setAbierto] = useState(inicial);
  return (
    <View style={estilos.desplegable}>
      <Pressable
        onPress={() => setAbierto(!abierto)}
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        style={estilos.desplegableCabecera}
      >
        <View style={{ flex: 1, gap: espaciado.sm }}>
          <Text style={estilos.texto}>
            <Text style={estilos.fuerte}>{titulo}</Text>
            {detalle && <Text style={estilos.secundario}>{`  ${detalle}`}</Text>}
          </Text>
          {debajo}
        </View>
        <View style={abierto && { transform: [{ rotate: "180deg" }] }}>
          <Icono nombre="desplegar" tamano={20} color={colors.textoSecundario} />
        </View>
      </Pressable>
      {abierto && <View style={{ paddingBottom: espaciado.md }}>{children}</View>}
    </View>
  );
}

export function Subtitulo({ children }: { children: ReactNode }) {
  return (
    <Text style={estilos.subtitulo} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Enlace({ texto, onPress, url }: { texto: string; onPress?: () => void; url?: string }) {
  return (
    <Pressable
      onPress={onPress ?? (() => void Linking.openURL(url!))}
      accessibilityRole={url ? "link" : "button"}
      style={estilos.enlace}
    >
      <Text style={estilos.enlaceTexto}>{texto}</Text>
    </Pressable>
  );
}

export const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.fondo },
  pagina: { padding: espaciado.lg, width: "100%", maxWidth: 760, alignSelf: "center" },
  portada: {
    gap: espaciado.sm,
    padding: espaciado.lg,
    borderWidth: 1,
    borderLeftWidth: 6,
    borderColor: colors.borde,
    borderRadius: 6,
    backgroundColor: colors.superficie,
  },
  filaTitulo: { flexDirection: "row", alignItems: "center" },
  titulo: {
    flexShrink: 1,
    fontFamily: fuenteTitulos,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: "700",
    color: colors.marino,
  },
  subtitulo: {
    fontFamily: fuenteTitulos,
    fontSize: 19,
    lineHeight: 25,
    fontWeight: "700",
    color: colors.marino,
    marginTop: espaciado.xl,
    marginBottom: espaciado.sm,
  },
  texto: { fontSize: 15, lineHeight: 21, color: colors.texto },
  fuerte: { fontSize: 15, lineHeight: 21, fontWeight: "700", color: colors.texto },
  secundario: { fontSize: 14, lineHeight: 20, color: colors.textoSecundario },
  aviso: {
    marginVertical: espaciado.sm,
    padding: espaciado.sm,
    borderLeftWidth: 3,
    borderLeftColor: "#c98a00",
    backgroundColor: "#fdf6e3",
    fontSize: 14,
    lineHeight: 20,
    color: colors.texto,
  },
  etiqueta: {
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 11,
    overflow: "hidden",
    fontSize: 12,
    fontWeight: "700",
  },
  etiquetaSuave: { backgroundColor: colors.primarioSuave, color: colors.primario },
  pestanas: { flexGrow: 0, marginVertical: espaciado.lg, borderBottomWidth: 1, borderBottomColor: colors.borde },
  pestana: {
    minHeight: 46,
    justifyContent: "center",
    marginRight: espaciado.xl,
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  pestanaTexto: { fontSize: 15, color: colors.textoSecundario },
  pestanaActiva: { fontWeight: "700", color: colors.texto },
  pestanaCantidad: { fontWeight: "400", color: colors.textoSecundario },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: espaciado.sm },
  chipsDeslizables: { flexGrow: 0, marginHorizontal: -espaciado.lg },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  chipPunto: { width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: "#fff" },
  chipActivo: { backgroundColor: colors.primario, borderColor: colors.primario },
  chipTexto: { fontSize: 14, fontWeight: "600", color: colors.textoSecundario },
  desplegable: { borderBottomWidth: 1, borderBottomColor: colors.borde },
  desplegableCabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaciado.sm,
    minHeight: 48,
    paddingVertical: 10,
  },
  enlace: { alignSelf: "flex-start", minHeight: 40, justifyContent: "center" },
  enlaceTexto: { fontSize: 15, fontWeight: "600", color: colors.primario },
  input: {
    minHeight: 44,
    paddingHorizontal: espaciado.md,
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    fontSize: 15,
    color: colors.texto,
    backgroundColor: colors.superficie,
  },
});

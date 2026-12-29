import { buscarFicha, fechaLarga } from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Cargando, estilos as comunes, Pagina } from "../components/Ficha";
import { ImagenNoticia } from "../components/ImagenNoticia";
import { apiClient } from "../lib/apiClient";
import { irA } from "../lib/portada";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado, fuenteTitulos } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Guia">;

function Fila({ titulo, detalle, url }: { titulo: string; detalle: string; url: string }) {
  return (
    <Pressable
      onPress={() => void Linking.openURL(url)}
      accessibilityRole="link"
      accessibilityLabel={`${titulo}, ${detalle}. Abre el navegador`}
      style={({ pressed }) => [estilos.fila, pressed && { backgroundColor: colors.fondo }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={estilos.filaTitulo}>{titulo}</Text>
        <Text style={estilos.secundario}>{detalle}</Text>
      </View>
      <Text style={estilos.filaTitulo}>↗</Text>
    </Pressable>
  );
}

export function GuiaScreen({ navigation, route }: Props) {
  const { id } = route.params;
  const { data: portada } = useQuery({ queryKey: ["portada"], queryFn: () => apiClient.obtenerPortada() });
  const { data: elecciones } = useQuery({
    queryKey: ["elecciones"],
    queryFn: () => apiClient.listarElecciones(),
    throwOnError: false,
  });
  const ficha = portada && buscarFicha(portada, id);
  const novedad = ficha && "etiqueta" in ficha ? ficha : null;
  const noticia = ficha && "publicada" in ficha ? ficha : null;
  const titulo = ficha?.titulo;
  useEffect(() => {
    if (titulo) navigation.setOptions({ title: titulo });
  }, [navigation, titulo]);

  if (!portada) return <Cargando />;
  if (!ficha) {
    return (
      <Pagina>
        <Text style={comunes.texto}>Esta guía ya no está disponible.</Text>
      </Pagina>
    );
  }
  return (
    <Pagina>
      {novedad && <Text style={estilos.etiqueta}>{novedad.etiqueta}</Text>}
      <Text style={estilos.titulo} accessibilityRole="header">
        {ficha.titulo}
      </Text>
      {novedad?.fecha && <Text style={estilos.fecha}>{fechaLarga(novedad.fecha)}</Text>}
      {noticia && <Text style={estilos.fecha}>{fechaLarga(noticia.publicada)}</Text>}
      {noticia?.imagen && (
        <View style={estilos.imagen}>
          <ImagenNoticia uri={noticia.imagen} />
        </View>
      )}
      {ficha.detalle.map((parrafo, i) => (
        <Text key={i} style={estilos.parrafo}>
          {parrafo}
        </Text>
      ))}
      {ficha.fechas.length > 0 && (
        <View style={estilos.lista}>
          {ficha.fechas.map((f) => (
            <Fila key={f.fecha + f.texto} titulo={f.texto} detalle={fechaLarga(f.fecha)} url={f.fuente.url} />
          ))}
        </View>
      )}
      {ficha.oficiales.length > 0 && (
        <>
          <Text style={estilos.subtitulo}>{noticia ? "Fuente" : "Páginas oficiales"}</Text>
          <View style={estilos.lista}>
            {ficha.oficiales.map((o) => (
              <Fila key={o.url} titulo={o.texto} detalle={o.organismo} url={o.url} />
            ))}
          </View>
        </>
      )}
      {ficha.internos.length > 0 && (
        <>
          <Text style={estilos.subtitulo}>En CIVITAS</Text>
          <View style={estilos.internos}>
            {ficha.internos.map((i) => (
              <Pressable
                key={i.texto}
                accessibilityRole="button"
                style={estilos.interno}
                onPress={() => irA(navigation, i.destino, elecciones)}
              >
                <Text style={estilos.internoTexto}>{i.texto}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Pagina>
  );
}

const estilos = StyleSheet.create({
  etiqueta: { fontSize: 13, fontWeight: "600", color: colors.primario, marginBottom: 2 },
  titulo: { fontSize: 22, lineHeight: 27, fontFamily: fuenteTitulos, fontWeight: "700", color: colors.marino },
  fecha: { fontSize: 15, fontWeight: "600", color: colors.texto, marginTop: espaciado.xs },
  imagen: { marginTop: espaciado.md, borderRadius: 6, overflow: "hidden" },
  parrafo: { fontSize: 15, lineHeight: 22, color: colors.texto, marginTop: espaciado.sm },
  subtitulo: { fontSize: 16, fontWeight: "700", color: colors.texto, marginTop: espaciado.xl },
  secundario: { fontSize: 13, lineHeight: 18, color: colors.textoSecundario },
  lista: {
    marginTop: espaciado.sm,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.borde,
    borderRadius: 6,
    overflow: "hidden",
  },
  fila: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: espaciado.md,
    paddingHorizontal: espaciado.md,
    paddingVertical: espaciado.sm,
    borderBottomWidth: 1,
    borderColor: colors.borde,
  },
  filaTitulo: { fontSize: 15, fontWeight: "600", color: colors.primario },
  internos: { flexDirection: "row", flexWrap: "wrap", gap: espaciado.sm, marginTop: espaciado.sm },
  interno: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.primario,
  },
  internoTexto: { fontSize: 14, fontWeight: "600", color: colors.primario },
});

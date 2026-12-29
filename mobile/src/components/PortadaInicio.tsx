import { cuantoFalta, diasHasta, fechaLarga, type Portada } from "@civitas/shared";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, espaciado, fuenteTitulos } from "../theme";
import { Boton } from "./Boton";
import { Icono } from "./Icono";
import { ImagenNoticia } from "./ImagenNoticia";

type Props = { portada: Portada; alAbrir: (guiaId: string) => void };

const NOTICIAS_A_LA_VISTA = 3;

export function PortadaInicio({ portada, alAbrir }: Props) {
  const [principal, ...resto] = portada.novedades;
  const noticias = portada.noticias ?? [];
  const [todas, setTodas] = useState(false);
  const dias = principal?.fecha ? diasHasta(principal.fecha) : null;

  return (
    <View>
      {principal && (
        <>
          <Text style={estilos.titulo} accessibilityRole="header">
            Lo que viene
          </Text>
          <Pressable onPress={() => alAbrir(principal.id)} accessibilityRole="button" style={estilos.principal}>
            <Text style={estilos.principalEtiqueta}>{principal.etiqueta}</Text>
            <Text style={estilos.principalTitulo}>{principal.titulo}</Text>
            {principal.fecha && dias !== null && (
              <Text style={estilos.principalTexto}>
                <Text style={estilos.cuenta}>{dias > 1 ? dias : cuantoFalta(principal.fecha)}</Text>
                {dias > 1 && " días"}
              </Text>
            )}
            <Text style={estilos.principalTexto}>
              {principal.fecha ? fechaLarga(principal.fecha) : principal.resumen}
            </Text>
            <Text style={estilos.principalMas}>Ver más</Text>
          </Pressable>
          {resto.map((n) => (
            <Pressable key={n.id} onPress={() => alAbrir(n.id)} accessibilityRole="button" style={estilos.novedad}>
              <Icono nombre={n.icono} color={colors.primario} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={estilos.etiqueta}>{n.etiqueta}</Text>
                <Text style={estilos.fuerte}>{n.titulo}</Text>
                <Text style={estilos.texto}>
                  {n.fecha ? `${fechaLarga(n.fecha)} · ${cuantoFalta(n.fecha)}` : n.resumen}
                </Text>
              </View>
            </Pressable>
          ))}
          <Text style={estilos.pie}>
            Fechas revisadas en páginas oficiales el{" "}
            {new Date(`${portada.revisado}T12:00:00`).toLocaleDateString("es-AR")}.
          </Text>
        </>
      )}

      {noticias.length > 0 && (
        <>
          <Text style={[estilos.titulo, estilos.segundo]} accessibilityRole="header">
            Noticias
          </Text>
          {(todas ? noticias : noticias.slice(0, NOTICIAS_A_LA_VISTA)).map((n) => (
            <Pressable key={n.id} onPress={() => alAbrir(n.id)} accessibilityRole="button" style={estilos.noticia}>
              {n.imagen && <ImagenNoticia uri={n.imagen} />}
              <View style={estilos.noticiaTexto}>
                <Text style={estilos.etiqueta}>{fechaLarga(n.publicada)}</Text>
                <Text style={estilos.fuerte}>{n.titulo}</Text>
                <Text style={estilos.texto}>{n.resumen}</Text>
              </View>
            </Pressable>
          ))}
          {!todas && noticias.length > NOTICIAS_A_LA_VISTA && (
            <View style={{ marginTop: espaciado.sm }}>
              <Boton
                titulo={`Ver las ${noticias.length} noticias`}
                variante="secundario"
                onPress={() => setTodas(true)}
              />
            </View>
          )}
        </>
      )}

      <Text style={[estilos.titulo, estilos.segundo]} accessibilityRole="header">
        Informate
      </Text>
      <View style={estilos.grilla}>
        {portada.informate.map((f) => (
          <Pressable key={f.id} onPress={() => alAbrir(f.id)} accessibilityRole="button" style={estilos.informate}>
            <Icono nombre={f.icono} color={colors.primario} tamano={24} />
            <Text style={estilos.fuerte}>{f.titulo}</Text>
            <Text style={estilos.texto}>{f.resumen}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const tarjeta = {
  borderWidth: 1,
  borderColor: colors.borde,
  borderRadius: 6,
  backgroundColor: colors.superficie,
} as const;

const estilos = StyleSheet.create({
  titulo: { fontSize: 28, lineHeight: 33, fontFamily: fuenteTitulos, fontWeight: "700", color: colors.marino },
  segundo: { fontSize: 22, lineHeight: 28, marginTop: espaciado.xl },
  principal: {
    marginTop: espaciado.md,
    padding: espaciado.lg,
    gap: espaciado.xs,
    borderRadius: 6,
    backgroundColor: colors.primario,
  },
  principalEtiqueta: { fontSize: 13, fontWeight: "600", color: "#d6e8f7" },
  principalTitulo: { fontSize: 20, lineHeight: 25, fontWeight: "700", color: "#fff" },
  principalTexto: { fontSize: 15, color: "#fff" },
  cuenta: { fontSize: 40, lineHeight: 48, fontWeight: "800" },
  principalMas: { marginTop: espaciado.sm, fontWeight: "600", color: "#fff", textDecorationLine: "underline" },
  novedad: { ...tarjeta, flexDirection: "row", gap: espaciado.md, marginTop: espaciado.sm, padding: espaciado.md },
  noticia: { ...tarjeta, marginTop: espaciado.sm, overflow: "hidden" },
  noticiaTexto: { gap: 2, padding: espaciado.md },
  etiqueta: { fontSize: 13, fontWeight: "600", color: colors.textoSecundario },
  fuerte: { fontSize: 16, lineHeight: 21, fontWeight: "700", color: colors.texto },
  texto: { fontSize: 14, lineHeight: 20, color: colors.textoSecundario },
  pie: { fontSize: 12, color: colors.textoSecundario, marginTop: espaciado.sm },
  grilla: { flexDirection: "row", flexWrap: "wrap", gap: espaciado.sm, marginTop: espaciado.md },
  informate: { ...tarjeta, flexBasis: "45%", flexGrow: 1, gap: espaciado.xs, padding: espaciado.md },
});

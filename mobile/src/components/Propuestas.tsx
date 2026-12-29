import type { Propuesta } from "@civitas/shared";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, espaciado } from "../theme";
import { BotonFavorito } from "./BotonFavorito";
import { Enlace, estilos as ficha } from "./Ficha";
import { Tarjeta } from "./Tarjeta";

function TarjetaPropuesta({ p }: { p: Propuesta }) {
  const [abierta, setAbierta] = useState(false);
  const fuente = p.versiones.find((v) => v.fuente)?.fuente;
  return (
    <Tarjeta>
      <View style={estilos.temas}>
        {p.temas.map((t) => (
          <Text key={t.id} style={[ficha.etiqueta, estilos.tema]}>
            {t.nombre}
          </Text>
        ))}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Text style={[estilos.titulo, { flexShrink: 1 }]}>{p.titulo}</Text>
        <BotonFavorito tipo="propuesta" id={p.id} />
      </View>
      <Text style={[ficha.texto, { marginTop: 4 }]}>{p.descripcionResumida}</Text>
      {p.versiones.length > 1 ? (
        <Enlace
          texto={abierta ? "Ocultar cambios" : `Ver cómo cambió (${p.versiones.length} versiones)`}
          onPress={() => setAbierta(!abierta)}
        />
      ) : (
        fuente && <Enlace texto="Ver fuente ↗" url={fuente} />
      )}
      {abierta &&
        p.versiones.map((v) => (
          <View key={v.id} style={estilos.version}>
            <Text style={ficha.fuerte}>
              Versión {v.version} · {new Date(v.fecha).toLocaleDateString("es-AR")}
            </Text>
            <Text style={ficha.secundario}>{v.descripcion}</Text>
            {v.fuente && <Enlace texto="Ver fuente ↗" url={v.fuente} />}
          </View>
        ))}
    </Tarjeta>
  );
}

export function Propuestas({ propuestas }: { propuestas: Propuesta[] }) {
  if (propuestas.length === 0) return <Text style={ficha.secundario}>Todavía no hay propuestas cargadas.</Text>;
  return propuestas.map((p) => <TarjetaPropuesta key={p.id} p={p} />);
}

const estilos = StyleSheet.create({
  temas: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginBottom: espaciado.sm },
  tema: { backgroundColor: colors.primarioSuave, color: colors.primario },
  titulo: { fontSize: 17, lineHeight: 22, fontWeight: "700", color: colors.texto },
  version: { marginTop: espaciado.sm, paddingLeft: espaciado.md, borderLeftWidth: 2, borderLeftColor: colors.borde },
});

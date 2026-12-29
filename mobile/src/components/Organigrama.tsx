import {
  FOTOS_AUTORIDADES,
  iniciales,
  nombreLegible,
  principalesDelEstado,
  separarPresidencia,
  type NodoOrganigrama,
} from "@civitas/shared";
import type { ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import { colors, espaciado, fuenteTitulos } from "../theme";
import { Desplegable, Enlace, estilos as ficha } from "./Ficha";
import { Tarjeta } from "./Tarjeta";

const FOTOS: Record<string, ImageSourcePropType> = {
  "/autoridades/javier-milei.jpg": require("../../../web/public/autoridades/javier-milei.jpg"),
  "/autoridades/diego-santilli.jpg": require("../../../web/public/autoridades/diego-santilli.jpg"),
  "/autoridades/pablo-quirno.jpg": require("../../../web/public/autoridades/pablo-quirno.jpg"),
  "/autoridades/carlos-presti.jpg": require("../../../web/public/autoridades/carlos-presti.jpg"),
  "/autoridades/luis-caputo.jpg": require("../../../web/public/autoridades/luis-caputo.jpg"),
  "/autoridades/juan-bautista-mahiques.jpg": require("../../../web/public/autoridades/juan-bautista-mahiques.jpg"),
  "/autoridades/alejandra-monteoliva.jpg": require("../../../web/public/autoridades/alejandra-monteoliva.jpg"),
  "/autoridades/sandra-pettovello.jpg": require("../../../web/public/autoridades/sandra-pettovello.jpg"),
  "/autoridades/federico-sturzenegger.jpg": require("../../../web/public/autoridades/federico-sturzenegger.jpg"),
  "/autoridades/victoria-villarruel.jpg": require("../../../web/public/autoridades/victoria-villarruel.jpg"),
  "/autoridades/horacio-rosatti.jpg": require("../../../web/public/autoridades/horacio-rosatti.jpg"),
  "/autoridades/carlos-rosenkrantz.jpg": require("../../../web/public/autoridades/carlos-rosenkrantz.jpg"),
  "/autoridades/ricardo-lorenzetti.jpg": require("../../../web/public/autoridades/ricardo-lorenzetti.jpg"),
  "/autoridades/mario-lugones.jpg": require("../../../web/public/autoridades/mario-lugones.jpg"),
  "/autoridades/martin-menem.jpg": require("../../../web/public/autoridades/martin-menem.jpg"),
  "/autoridades/cecilia-moreau.jpg": require("../../../web/public/autoridades/cecilia-moreau.jpg"),
  "/autoridades/luis-petri.jpg": require("../../../web/public/autoridades/luis-petri.jpg"),
};

type AlAbrir = (organismoId: string) => void;

function Autoridad(props: { nombre: string | null; cargo: string; principal?: boolean; onPress: () => void }) {
  const { nombre, cargo, principal, onPress } = props;
  const datos = nombre ? FOTOS_AUTORIDADES[nombre] : undefined;
  const foto = datos && FOTOS[datos.archivo];
  const lado = principal ? 104 : 72;
  const forma = [estilos.foto, { width: lado, height: lado, borderRadius: lado / 2 }];
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[estilos.autoridad, principal && { width: "100%" }]}>
      <View style={forma}>
        {foto ? (
          <Image
            source={foto}
            style={{ width: lado, height: lado * Math.max(1, datos.proporcion) }}
            resizeMode="cover"
          />
        ) : (
          <Text style={estilos.iniciales}>{nombre ? iniciales(nombre) : "?"}</Text>
        )}
      </View>
      <Text style={estilos.nombre}>{nombre ?? "Sin datos de quién la preside"}</Text>
      <Text style={estilos.cargo}>{cargo}</Text>
    </Pressable>
  );
}

function Nivel({ nodos, alAbrir, principal }: { nodos: NodoOrganigrama[]; alAbrir: AlAbrir; principal?: boolean }) {
  return (
    <View style={estilos.nivel}>
      {nodos.flatMap((n) =>
        (n.titulares.length > 0 ? n.titulares : [null]).map((t) => (
          <Autoridad
            key={`${n.id}-${t?.personaNombre}`}
            nombre={t && nombreLegible(t.personaNombre)}
            cargo={t?.cargo ?? n.nombre}
            principal={principal}
            onPress={() => alAbrir(n.id)}
          />
        )),
      )}
    </View>
  );
}

function Poder({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Tarjeta style={{ paddingHorizontal: espaciado.sm }}>
      <Text style={estilos.titulo} accessibilityRole="header">
        {titulo}
      </Text>
      {children}
    </Tarjeta>
  );
}

export function Organigrama({ arbol, alAbrir }: { arbol: NodoOrganigrama[]; alAbrir: AlAbrir }) {
  const { presidencia, jefatura, ministerios, camaras, tribunales } = principalesDelEstado(arbol);
  const congreso = camaras.map(separarPresidencia);
  const vices = congreso.flatMap((c) => c.vices ?? []);
  if (!presidencia && camaras.length === 0 && tribunales.length === 0) return null;
  return (
    <View>
      {presidencia && (
        <Poder titulo="Poder Ejecutivo">
          <Nivel nodos={[presidencia]} alAbrir={alAbrir} principal />
          {jefatura.length > 0 && (
            <>
              <View style={estilos.union} />
              <Nivel nodos={jefatura} alAbrir={alAbrir} />
            </>
          )}
          {ministerios.length > 0 && (
            <>
              <View style={estilos.union} />
              <View style={estilos.rama} />
              <Nivel nodos={ministerios} alAbrir={alAbrir} />
            </>
          )}
        </Poder>
      )}
      {camaras.length > 0 && (
        <Poder titulo="Poder Legislativo">
          <Nivel nodos={congreso.map((c) => c.preside)} alAbrir={alAbrir} />
          {vices.length > 0 && (
            <>
              <View style={estilos.union} />
              <Nivel nodos={vices} alAbrir={alAbrir} />
            </>
          )}
        </Poder>
      )}
      {tribunales.length > 0 && (
        <Poder titulo="Poder Judicial">
          <Text style={estilos.cargo}>{tribunales.map((n) => n.nombre).join(" · ")}</Text>
          <Nivel nodos={tribunales} alAbrir={alAbrir} />
        </Poder>
      )}
      <Desplegable titulo="Créditos de las fotos (recortadas)">
        {Object.entries(FOTOS_AUTORIDADES).map(([nombre, f]) => (
          <View key={nombre}>
            <Text style={ficha.secundario}>
              {nombre}: {f.autor}, {f.licencia}.
            </Text>
            <Enlace texto="Ver original ↗" url={f.fuente} />
          </View>
        ))}
      </Desplegable>
    </View>
  );
}

const estilos = StyleSheet.create({
  titulo: {
    fontFamily: fuenteTitulos,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    color: colors.marino,
    marginBottom: espaciado.md,
  },
  nivel: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", rowGap: espaciado.md },
  autoridad: { width: "50%", alignItems: "center", gap: 2, padding: espaciado.xs },
  foto: {
    alignItems: "center",
    justifyContent: "flex-start",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: colors.primario,
    backgroundColor: colors.primarioSuave,
    marginBottom: espaciado.xs,
  },
  iniciales: { marginTop: "auto", marginBottom: "auto", fontSize: 22, fontWeight: "700", color: colors.primario },
  nombre: { fontSize: 14, lineHeight: 18, fontWeight: "700", textAlign: "center", color: colors.texto },
  cargo: { fontSize: 13, lineHeight: 17, textAlign: "center", color: colors.textoSecundario },
  union: { alignSelf: "center", width: 2, height: 20, backgroundColor: colors.primario },
  rama: { alignSelf: "center", width: "60%", height: 2, marginBottom: espaciado.md, backgroundColor: colors.primario },
});

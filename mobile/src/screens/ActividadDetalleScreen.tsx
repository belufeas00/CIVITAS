import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { fechaSinHora, AVISO_VOTACION_SIN_CONFIRMAR, type Camara } from "@civitas/shared";
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { estilos as ficha } from "../components/Ficha";
import { Tarjeta } from "../components/Tarjeta";
import { BarraVotos } from "../components/Votos";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado, fuenteTitulos } from "../theme";
import { COLORES_ESTADO, ETIQUETA_ESTADO } from "../components/ResultadoLegislativo";

const NOMBRE_CAMARA: Record<Camara, string> = { DIPUTADOS: "Diputados", SENADO: "Senado" };

type Props = NativeStackScreenProps<RootStackParamList, "ActividadDetalle">;

function Badge({ estado }: { estado: keyof typeof ETIQUETA_ESTADO }) {
  return (
    <Text
      style={[estilos.badge, { backgroundColor: COLORES_ESTADO[estado].fondo, color: COLORES_ESTADO[estado].texto }]}
    >
      {ETIQUETA_ESTADO[estado]}
    </Text>
  );
}

export function ActividadDetalleScreen({ route, navigation }: Props) {
  const { tipo, id } = route.params;

  const { data: ley } = useQuery({
    queryKey: ["ley", id],
    queryFn: () => apiClient.obtenerLey(id),
    enabled: tipo === "LEY",
  });
  const { data: proyecto } = useQuery({
    queryKey: ["proyecto-legislativo", id],
    queryFn: () => apiClient.obtenerProyectoLegislativo(id),
    enabled: tipo === "PROYECTO",
  });

  if (tipo === "LEY" && ley) {
    const textoUrl = ley.textoActualizadoUrl ?? ley.textoOriginalUrl;
    const v = ley.votacionSenado;
    return (
      <ScrollView style={estilos.contenedor} contentContainerStyle={{ padding: espaciado.lg }}>
        <Badge estado="SANCIONADA" />
        <Text style={estilos.titulo}>{ley.titulo}</Text>
        {ley.resumen && <Text style={estilos.cuerpo}>{ley.resumen}</Text>}
        <Text style={estilos.secundario}>
          Ley {ley.numeroNorma}
          {ley.fechaSancion ? ` · ${new Date(ley.fechaSancion).toLocaleDateString("es-AR", { timeZone: "UTC" })}` : ""}
          {ley.expedienteSenado ? ` · Expediente ${ley.expedienteSenado}` : ""}
        </Text>
        {ley.textoResumido && <Text style={estilos.cuerpo}>{ley.textoResumido}</Text>}
        {textoUrl && (
          <TouchableOpacity onPress={() => Linking.openURL(textoUrl)}>
            <Text style={estilos.link}>
              {textoUrl.includes("senado.gob.ar")
                ? "Ver su recorrido en el Senado ↗"
                : "Ver texto completo en Infoleg ↗"}
            </Text>
          </TouchableOpacity>
        )}
        {v ? (
          <Tarjeta style={{ marginTop: espaciado.lg }}>
            <Text style={estilos.subtitulo}>Votación en el Senado</Text>
            {!ley.votacionConfirmada && <Text style={ficha.aviso}>{AVISO_VOTACION_SIN_CONFIRMAR}</Text>}
            <Text style={estilos.secundario}>
              {fechaSinHora(v.fecha)} · Resultado: {v.resultado.toLowerCase()}
            </Text>
            <View style={{ marginTop: espaciado.md }}>
              <BarraVotos
                conteo={{
                  AFIRMATIVO: v.votosAfirmativos,
                  NEGATIVO: v.votosNegativos,
                  ABSTENCION: v.abstenciones,
                  AUSENTE: v.ausentes,
                }}
              />
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate("VotacionDetalle", { camara: v.camara, actaId: v.actaIdOrigen })}
            >
              <Text style={estilos.link}>Ver quién votó →</Text>
            </TouchableOpacity>
          </Tarjeta>
        ) : (
          <Text style={estilos.secundario}>
            No tenemos el detalle de quién votó esta ley. Lo mostramos cuando se votó en el Senado desde 2005.
          </Text>
        )}
      </ScrollView>
    );
  }

  if (tipo === "PROYECTO" && proyecto) {
    return (
      <ScrollView style={estilos.contenedor} contentContainerStyle={{ padding: espaciado.lg }}>
        <Badge estado={proyecto.estado === "SANCIONADO" ? "SANCIONADA" : proyecto.estado} />
        <Text style={estilos.titulo}>{proyecto.titulo}</Text>
        <Text style={estilos.secundario}>
          Expediente {proyecto.expediente} · Origen: {NOMBRE_CAMARA[proyecto.camaraOrigen]}
          {proyecto.tipo ? ` · ${proyecto.tipo}` : ""}
        </Text>
        <Text style={[estilos.subtitulo, { marginTop: espaciado.lg }]}>Trámite</Text>
        {proyecto.eventos.map((e) => (
          <Tarjeta key={`${e.camara}-${e.fecha}`} style={{ marginTop: espaciado.sm }}>
            <Text style={estilos.subtitulo}>
              {new Date(e.fecha).toLocaleDateString("es-AR", { timeZone: "UTC" })} · {NOMBRE_CAMARA[e.camara]}:{" "}
              {e.resultado}
            </Text>
            {(e.comentario || e.nota) && (
              <Text style={estilos.secundario}>{[e.comentario, e.nota].filter(Boolean).join(" · ")}</Text>
            )}
          </Tarjeta>
        ))}
      </ScrollView>
    );
  }

  return <Text style={{ padding: espaciado.lg }}>Cargando…</Text>;
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.fondo },
  badge: {
    alignSelf: "flex-start",
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    marginBottom: espaciado.sm,
    overflow: "hidden",
  },
  titulo: { fontSize: 18, fontFamily: fuenteTitulos, fontWeight: "700", color: colors.marino },
  subtitulo: { fontWeight: "700", color: colors.texto },
  secundario: { color: colors.textoSecundario, marginTop: 4 },
  cuerpo: { color: colors.texto, marginTop: espaciado.md, lineHeight: 20 },
  link: { color: colors.primario, marginTop: espaciado.sm },
});

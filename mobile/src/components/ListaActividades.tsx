import {
  type ActividadPolitica,
  formatearFechaActividad,
  nombreLegible,
  type TipoActividadPolitica,
} from "@civitas/shared";
import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors, espaciado } from "../theme";
import { estilos as ficha } from "./Ficha";
import { Tarjeta } from "./Tarjeta";

export const ETIQUETA_TIPO_ACTIVIDAD: Record<TipoActividadPolitica, string> = {
  SESION_LEGISLATIVA: "Sesión legislativa",
  REUNION_COMISION: "Reunión de comisión",
  ACTO_DE_GOBIERNO: "Acto de gobierno",
  AGENDA_OFICIAL: "Agenda oficial",
  CAMPANIA: "Campaña",
  DECLARACION_PUBLICA: "Declaración pública",
  AUDIENCIA_GESTION_INTERESES: "Audiencia",
  DEBATE: "Debate",
  OTRO: "Otra",
};

export function ListaActividades({
  actividades,
  vacio,
  onLegislador,
}: {
  actividades: ActividadPolitica[];
  vacio: string;
  onLegislador: (legisladorId: string) => void;
}) {
  if (actividades.length === 0) return vacio ? <Text style={ficha.secundario}>{vacio}</Text> : null;
  return (
    <>
      {actividades.map((a) => (
        <Tarjeta key={a.id}>
          <View style={estilos.meta}>
            <Text style={[ficha.etiqueta, estilos.tipo]}>{ETIQUETA_TIPO_ACTIVIDAD[a.tipo]}</Text>
            <Text style={ficha.secundario}>{formatearFechaActividad(a)}</Text>
          </View>
          <Text style={estilos.titulo}>{a.titulo}</Text>
          {(a.lugar || a.eleccion || a.organismo) && (
            <Text style={ficha.secundario}>
              {[a.lugar, a.eleccion?.nombre, a.organismo?.nombre].filter(Boolean).join(" · ")}
            </Text>
          )}
          {a.descripcion && <Text style={[ficha.texto, { marginTop: 4 }]}>{a.descripcion}</Text>}
          {a.participantes.length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 4 }}>
              <Text style={ficha.secundario}>Participantes: </Text>
              {a.participantes.map((p, i) => (
                <TouchableOpacity
                  key={nombreLegible(p.personaNombre)}
                  disabled={!p.legisladorId}
                  onPress={() => p.legisladorId && onLegislador(p.legisladorId)}
                >
                  <Text style={[ficha.secundario, p.legisladorId && { color: colors.primario }]}>
                    {i > 0 ? ", " : ""}
                    {nombreLegible(p.personaNombre)}
                    {p.rol ? ` (${p.rol})` : ""}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <Text style={ficha.secundario}>Fuente: {a.fuenteDescripcion}</Text>
          {a.fuenteUrl && (
            <TouchableOpacity onPress={() => Linking.openURL(a.fuenteUrl!)}>
              <Text style={{ color: colors.primario, marginTop: 4 }}>Ver fuente ↗</Text>
            </TouchableOpacity>
          )}
        </Tarjeta>
      ))}
    </>
  );
}

const estilos = StyleSheet.create({
  meta: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: espaciado.sm, marginBottom: 6 },
  tipo: { backgroundColor: colors.primarioSuave, color: colors.primario },
  titulo: { fontSize: 16, lineHeight: 22, fontWeight: "700", color: colors.texto },
});

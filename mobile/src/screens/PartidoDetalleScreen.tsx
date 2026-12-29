import {
  agruparPor,
  CARGOS_LEGISLATIVOS,
  nombreDistrito,
  nombreLegible,
  tituloDesdeMayusculas,
  type CandidaturaResumen,
  type ListaElectoralAnio,
} from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Cargando, ChipPartido, Desplegable, estilos as ficha, Pagina, Pestanas, Portada } from "../components/Ficha";
import { Propuestas } from "../components/Propuestas";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "PartidoDetalle">;

const NOMBRE_CAMARA: Record<string, string> = { DIPUTADOS: "Diputados", SENADO: "Senado" };
const FORMULA = "PRESIDENTE Y VICEPRESIDENTE";

function Candidatura({ c, navigation }: { c: CandidaturaResumen; navigation: Props["navigation"] }) {
  const ir = c.legisladorId
    ? () => navigation.navigate("LegisladorDetalle", { legisladorId: c.legisladorId! })
    : c.candidatoId
      ? () => navigation.navigate("CandidatoDetalle", { candidatoId: c.candidatoId! })
      : undefined;
  return (
    <Text style={[ficha.texto, { paddingVertical: 4 }, ir && { color: colors.primario }]} onPress={ir}>
      {c.posicion !== null ? `${c.posicion}. ` : ""}
      {nombreLegible(c.nombreCompleto)}
      {c.subcategoria.startsWith("SUPLENTE") && <Text style={ficha.secundario}> · suplente</Text>}
      {c.subcategoria === "VICEPRESIDENTE" && <Text style={ficha.secundario}> · vice</Text>}
    </Text>
  );
}

function DetalleAnio({ anio, navigation }: { anio: ListaElectoralAnio; navigation: Props["navigation"] }) {
  if (anio.candidaturas.length === 0) {
    return <Text style={ficha.secundario}>Sin candidaturas cargadas para este año.</Text>;
  }
  return agruparPor(anio.candidaturas, (c) => c.cargo).map(([cargo, items]) => (
    <View key={cargo} style={{ marginBottom: espaciado.md }}>
      <Text style={ficha.fuerte}>
        {cargo === FORMULA ? "Fórmula presidencial" : (CARGOS_LEGISLATIVOS[cargo] ?? tituloDesdeMayusculas(cargo))}
      </Text>
      {cargo === FORMULA
        ? items.map((c) => <Candidatura key={c.id} c={c} navigation={navigation} />)
        : agruparPor(items, (c) => nombreDistrito(c.distrito)).map(([distrito, personas]) => (
            <Desplegable key={distrito} titulo={distrito} detalle={String(personas.length)}>
              {personas.map((c) => (
                <Candidatura key={c.id} c={c} navigation={navigation} />
              ))}
            </Desplegable>
          ))}
    </View>
  ));
}

export function PartidoDetalleScreen({ route, navigation }: Props) {
  const { partidoId, anio } = route.params;
  const { data: partido } = useQuery({
    queryKey: ["partido", partidoId],
    queryFn: () => apiClient.obtenerPartido(partidoId),
  });
  const { data: propuestas } = useQuery({
    queryKey: ["propuestas-partido", partidoId],
    queryFn: () => apiClient.listarPropuestas({ partidoId }),
  });
  const { data: anios } = useQuery({
    queryKey: ["lista-electoral-completa-partido", partidoId],
    queryFn: () => apiClient.obtenerListaElectoralCompleta(partidoId),
  });
  if (!partido || !propuestas || !anios) return <Cargando />;

  const enCamara = (camara: string) => partido.legisladores.filter((l) => l.legislador.camara === camara).length;
  const ganadas = anios.filter((a) => a.ganoPresidencia).length;
  const cifras = [
    { valor: enCamara("DIPUTADOS"), texto: "en Diputados" },
    { valor: enCamara("SENADO"), texto: "en el Senado" },
    { valor: anios.length, texto: anios.length === 1 ? "elección" : "elecciones" },
    { valor: ganadas, texto: ganadas === 1 ? "presidencia ganada" : "presidencias ganadas" },
  ].filter((c) => c.valor > 0);

  return (
    <Pagina>
      <Portada color={partido.colorHex} titulo={partido.nombre} arriba={<ChipPartido partido={partido} />}>
        {partido.descripcion && <Text style={ficha.texto}>{partido.descripcion}</Text>}
        <View style={estilos.cifras}>
          {cifras.map((c) => (
            <View key={c.texto}>
              <Text style={estilos.cifra}>{c.valor}</Text>
              <Text style={ficha.secundario}>{c.texto}</Text>
            </View>
          ))}
        </View>
      </Portada>

      <Pestanas
        inicial={anio ? "elecciones" : propuestas.length > 0 ? "propuestas" : "congreso"}
        pestanas={[
          {
            id: "propuestas",
            titulo: "Propuestas",
            cantidad: propuestas.length,
            contenido: <Propuestas propuestas={propuestas} />,
          },
          {
            id: "congreso",
            titulo: "En el Congreso",
            cantidad: partido.legisladores.length,
            contenido:
              partido.legisladores.length === 0 ? (
                <Text style={ficha.secundario}>No tenemos legisladores en ejercicio asociados a este partido.</Text>
              ) : (
                partido.legisladores.map(({ legislador: l, conteoVotos: v }) => (
                  <Pressable
                    key={l.id}
                    accessibilityRole="button"
                    onPress={() => navigation.navigate("LegisladorDetalle", { legisladorId: l.id })}
                  >
                    <Tarjeta style={{ padding: espaciado.md, marginBottom: espaciado.sm }}>
                      <Text style={ficha.fuerte}>{nombreLegible(l.nombreCompleto)}</Text>
                      <Text style={ficha.secundario}>
                        {NOMBRE_CAMARA[l.camara]}
                        {l.distrito ? ` · ${nombreDistrito(l.distrito)}` : ""}
                      </Text>
                      {v.AFIRMATIVO + v.NEGATIVO + v.AUSENTE > 0 && (
                        <Text style={ficha.secundario}>
                          {v.AFIRMATIVO} a favor, {v.NEGATIVO} en contra, {v.AUSENTE}{" "}
                          {v.AUSENTE === 1 ? "ausencia" : "ausencias"}
                        </Text>
                      )}
                    </Tarjeta>
                  </Pressable>
                ))
              ),
          },
          {
            id: "elecciones",
            titulo: "Elecciones",
            cantidad: anios.length,
            contenido:
              anios.length === 0 ? (
                <Text style={ficha.secundario}>Todavía no cargamos candidaturas de este partido.</Text>
              ) : (
                <>
                  <Text style={ficha.secundario}>Fuente: Cámara Nacional Electoral.</Text>
                  {anios.map((a, i) => (
                    <Desplegable
                      key={a.anio}
                      titulo={String(a.anio)}
                      detalle={[
                        a.tipo === "PRESIDENCIAL" ? "Presidencial" : "Legislativa",
                        a.ganoPresidencia && "ganó la presidencia",
                        a.esOficialismo && "gobernaba",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      inicial={anio ? a.anio === anio : i === 0}
                    >
                      <DetalleAnio anio={a} navigation={navigation} />
                    </Desplegable>
                  ))}
                </>
              ),
          },
        ]}
      />
    </Pagina>
  );
}

const estilos = StyleSheet.create({
  cifras: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: espaciado.xl,
    rowGap: espaciado.sm,
    marginTop: espaciado.sm,
  },
  cifra: { fontSize: 23, lineHeight: 28, fontWeight: "700", color: colors.texto },
});

import { armarComparados, propuestasDe, type Comparado, type Propuesta } from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BotonFavorito } from "../components/BotonFavorito";
import { Cargando, Chips, Desplegable, Enlace, estilos as ficha, Pagina } from "../components/Ficha";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Temas">;

const TODOS = "";
const GRUPOS_ABIERTOS = 2;

const alternar = (elegidos: string[], id: string) =>
  id === TODOS ? [] : elegidos.includes(id) ? elegidos.filter((x) => x !== id) : [...elegidos, id];

function TarjetaComparada({
  titulo,
  color,
  propuestas,
}: {
  titulo: string;
  color: string | null;
  propuestas: Propuesta[];
}) {
  return (
    <Tarjeta style={{ borderTopWidth: 4, borderTopColor: color ?? colors.borde }}>
      <Text style={estilos.titulo}>{titulo}</Text>
      {propuestas.map((p) => (
        <View key={p.id} style={{ marginTop: espaciado.sm }}>
          <View style={{ flexDirection: "row" }}>
            <Text style={[ficha.fuerte, { flexShrink: 1 }]}>{p.titulo}</Text>
            <BotonFavorito tipo="propuesta" id={p.id} />
          </View>
          <Text style={ficha.texto}>{p.descripcionResumida}</Text>
        </View>
      ))}
    </Tarjeta>
  );
}

export function TemasScreen({ navigation, route }: Props) {
  const [comparadoIds, setComparadoIds] = useState<string[]>([]);
  const temaInicial = route.params?.temaId;
  const [temaIds, setTemaIds] = useState<string[]>(temaInicial ? [temaInicial] : []);
  const [ver, setVer] = useState<"tema" | "candidato">("tema");
  const { data: temas } = useQuery({ queryKey: ["temas"], queryFn: () => apiClient.listarTemas() });
  const { data: partidos } = useQuery({ queryKey: ["partidos"], queryFn: () => apiClient.listarPartidos() });
  const { data: propuestas } = useQuery({ queryKey: ["propuestas"], queryFn: () => apiClient.listarPropuestas() });
  const { data: elecciones } = useQuery({ queryKey: ["elecciones"], queryFn: () => apiClient.listarElecciones() });
  const eleccion = elecciones
    ?.filter((e) => e.conPropuestas && e.tipo === "PRESIDENCIAL")
    .sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const { data: candidatos } = useQuery({
    queryKey: ["candidatos-eleccion", eleccion?.id],
    queryFn: () => apiClient.listarCandidatosPorEleccion(eleccion!.id),
    enabled: !!eleccion,
  });
  if (!temas || !partidos || !propuestas || !elecciones || (eleccion && !candidatos)) return <Cargando />;

  const comparados = armarComparados(candidatos ?? [], partidos, propuestas);
  const elegidos = comparados.filter((c) => comparadoIds.length === 0 || comparadoIds.includes(c.id));
  const temasVisibles = temas.filter((t) => temaIds.includes(t.id));
  const deQueSon = eleccion ? ` Son las propuestas de la ${eleccion.nombre.toLowerCase()}.` : "";

  if (temasVisibles.length === 0) {
    return (
      <Pagina>
        <Text style={[ficha.secundario, { marginBottom: espaciado.md }]}>
          Elegí un tema para ver qué propuso cada candidato.{deQueSon}
        </Text>
        {temas.map((t) => (
          <Pressable key={t.id} accessibilityRole="button" onPress={() => setTemaIds([t.id])}>
            <Tarjeta>
              <Text style={estilos.titulo}>{t.nombre}</Text>
              {t.descripcion && <Text style={ficha.secundario}>{t.descripcion}</Text>}
            </Tarjeta>
          </Pressable>
        ))}
      </Pagina>
    );
  }
  const verFicha = (c: Comparado) =>
    c.candidatoId
      ? navigation.navigate("CandidatoDetalle", { candidatoId: c.candidatoId })
      : navigation.navigate("PartidoDetalle", { partidoId: c.partido.id });

  const grupos =
    ver === "tema"
      ? temasVisibles.map((t) => ({
          id: t.id,
          titulo: t.nombre,
          comparado: null,
          tarjetas: elegidos.map((c) => ({
            id: c.id,
            titulo: c.nombre,
            color: c.partido.colorHex,
            propuestas: propuestasDe(propuestas, c, t),
          })),
        }))
      : elegidos.map((c) => ({
          id: c.id,
          titulo: c.nombre,
          comparado: c,
          tarjetas: temasVisibles.map((t) => ({
            id: t.id,
            titulo: t.nombre,
            color: c.partido.colorHex,
            propuestas: propuestasDe(propuestas, c, t),
          })),
        }));
  const abiertos = grupos.length <= GRUPOS_ABIERTOS;

  return (
    <Pagina>
      <Text style={ficha.secundario}>
        Sumá otros temas o elegí candidatos para comparar lo que propusieron.{deQueSon}
      </Text>
      <Text style={estilos.etiqueta}>Candidatos</Text>
      <Chips
        opciones={[
          { valor: TODOS, label: "Todos" },
          ...comparados.map((c) => ({ valor: c.id, label: c.nombre, color: c.partido.colorHex })),
        ]}
        elegidos={comparadoIds.length > 0 ? comparadoIds : [TODOS]}
        onElegir={(id) => setComparadoIds(alternar(comparadoIds, id))}
      />
      <Text style={estilos.etiqueta}>Temas</Text>
      <Chips
        deslizable
        opciones={temas.map((t) => ({ valor: t.id, label: t.nombre }))}
        elegidos={temaIds}
        onElegir={(id) => setTemaIds(alternar(temaIds, id))}
      />
      <Text style={estilos.etiqueta}>Agrupar</Text>
      <Chips
        opciones={[
          { valor: "tema", label: "Por tema" },
          { valor: "candidato", label: "Por candidato" },
        ]}
        elegidos={[ver]}
        onElegir={setVer}
      />

      <View style={{ marginTop: espaciado.lg }}>
        {grupos.map((g) => {
          const con = g.tarjetas.filter((t) => t.propuestas.length > 0);
          const sin = g.tarjetas.filter((t) => t.propuestas.length === 0);
          return (
            <Desplegable key={`${ver}-${g.id}-${abiertos}`} titulo={g.titulo} inicial={abiertos}>
              {g.comparado && <Enlace texto="Ver ficha" onPress={() => verFicha(g.comparado)} />}
              {con.map(({ id, ...t }) => (
                <TarjetaComparada key={id} {...t} />
              ))}
              {sin.length > 0 && (
                <Text style={ficha.secundario}>Sin propuestas cargadas: {sin.map((t) => t.titulo).join(", ")}.</Text>
              )}
            </Desplegable>
          );
        })}
      </View>
    </Pagina>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: 17, lineHeight: 22, fontWeight: "700", color: colors.primario },
  etiqueta: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.texto,
    marginTop: espaciado.lg,
    marginBottom: espaciado.sm,
  },
});

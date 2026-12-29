import {
  agruparPor,
  cabezasDeLista,
  CARGOS_LEGISLATIVOS,
  formulasPresidenciales,
  nombreDistrito,
  nombreLegible,
  resumenEleccion,
  tituloDesdeMayusculas,
  type Eleccion,
  type FormulaPresidencial,
  type PartidoConCandidaturas,
} from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton } from "../components/Boton";
import { Eventos } from "../components/Eventos";
import { Cargando, Enlace, estilos as ficha, Pagina, Portada, Subtitulo } from "../components/Ficha";
import { Icono } from "../components/Icono";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "EleccionDetalle">;
type Navegacion = Props["navigation"];

function irAPersona(navigation: Navegacion, p: { legisladorId: string | null; candidatoId: string | null }) {
  if (p.legisladorId) return () => navigation.navigate("LegisladorDetalle", { legisladorId: p.legisladorId! });
  if (p.candidatoId) return () => navigation.navigate("CandidatoDetalle", { candidatoId: p.candidatoId! });
  return undefined;
}

function TarjetaFormula({
  f,
  anio,
  elegida,
  alternar,
  navigation,
}: {
  f: FormulaPresidencial;
  anio: number;
  elegida: boolean;
  alternar?: () => void;
  navigation: Navegacion;
}) {
  const ir = irAPersona(navigation, f);
  return (
    <Tarjeta style={{ borderTopWidth: 4, borderTopColor: f.colorHex ?? colors.borde }}>
      <View style={estilos.lista}>
        <Text
          style={[ficha.secundario, { flexShrink: 1 }, f.partidoId && { color: colors.primario }]}
          onPress={
            f.partidoId ? () => navigation.navigate("PartidoDetalle", { partidoId: f.partidoId!, anio }) : undefined
          }
        >
          {f.agrupacion}
        </Text>
        {f.gano && <Text style={[ficha.etiqueta, estilos.gano]}>Ganó</Text>}
      </View>
      <Text
        style={[estilos.nombre, f.gano && { fontSize: 23, lineHeight: 29 }, ir && { color: colors.primario }]}
        onPress={ir}
      >
        {f.presidente}
      </Text>
      {f.vicepresidente && <Text style={ficha.secundario}>Vice: {f.vicepresidente}</Text>}
      {alternar && (
        <Pressable
          onPress={alternar}
          style={estilos.elegir}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: elegida }}
          accessibilityLabel={`Comparar a ${f.presidente}`}
        >
          <View style={[estilos.casilla, elegida && estilos.casillaMarcada]}>
            {elegida && <Text style={{ color: "#fff", fontWeight: "800", fontSize: 14, lineHeight: 18 }}>✓</Text>}
          </View>
          <Text style={ficha.texto}>Comparar</Text>
        </Pressable>
      )}
    </Tarjeta>
  );
}

function Candidatos({
  eleccion,
  elegidos,
  alternar,
  navigation,
}: {
  eleccion: Eleccion;
  elegidos: string[];
  alternar: (id: string) => void;
  navigation: Navegacion;
}) {
  const { data: candidatos } = useQuery({
    queryKey: ["candidatos-eleccion", eleccion.id],
    queryFn: () => apiClient.listarCandidatosPorEleccion(eleccion.id),
  });
  const { data: listas } = useQuery({
    queryKey: ["candidaturas-por-partido", eleccion.id],
    queryFn: () => apiClient.listarCandidaturasPorPartido(eleccion.id),
  });
  if (!candidatos || !listas) return <Cargando />;
  const formulas = formulasPresidenciales(eleccion, listas, candidatos);
  if (formulas.length === 0) return <SinListas />;
  const presidencial = eleccion.tipo === "PRESIDENCIAL";
  const comparable = eleccion.conPropuestas && presidencial;
  return (
    <>
      <Subtitulo>
        {presidencial ? `Compitieron ${formulas.length} fórmulas` : `Candidatos (${formulas.length})`}
      </Subtitulo>
      {comparable && (
        <Text style={[ficha.secundario, { marginBottom: espaciado.md }]}>
          Marcá dos o más para comparar lo que propusieron, tema por tema.
        </Text>
      )}
      {formulas.map((f) => (
        <TarjetaFormula
          key={f.candidatoId ?? f.presidente}
          f={f}
          anio={eleccion.anio}
          elegida={!!f.candidatoId && elegidos.includes(f.candidatoId)}
          alternar={f.candidatoId && comparable ? () => alternar(f.candidatoId!) : undefined}
          navigation={navigation}
        />
      ))}
    </>
  );
}

function TarjetaLista({
  grupo,
  anio,
  navigation,
}: {
  grupo: PartidoConCandidaturas;
  anio: number;
  navigation: Navegacion;
}) {
  const [abierta, setAbierta] = useState(false);
  const partido = grupo.partido;
  return (
    <Tarjeta style={{ borderTopWidth: 4, borderTopColor: partido?.colorHex ?? colors.borde }}>
      <Text
        style={[estilos.nombre, partido && { color: colors.primario }]}
        onPress={partido ? () => navigation.navigate("PartidoDetalle", { partidoId: partido.id, anio }) : undefined}
      >
        {tituloDesdeMayusculas(grupo.candidaturas[0]?.agrupacion ?? grupo.agrupacionNombre)}
      </Text>
      {cabezasDeLista(grupo.candidaturas).map(({ cargo, persona }) => {
        const ir = irAPersona(navigation, persona);
        return (
          <View key={cargo} style={{ flexDirection: "row", marginTop: 6 }}>
            <Text style={[ficha.secundario, { width: 92 }]}>{cargo}</Text>
            <Text style={[ficha.texto, { flex: 1 }, ir && { color: colors.primario }]} onPress={ir}>
              {nombreLegible(persona.nombreCompleto)}
            </Text>
          </View>
        );
      })}
      <Enlace
        texto={abierta ? "Ocultar la lista" : `Ver la lista completa (${grupo.candidaturas.length})`}
        onPress={() => setAbierta(!abierta)}
      />
      {abierta &&
        agruparPor(grupo.candidaturas, (c) => c.cargo).map(([cargo, personas]) => (
          <View key={cargo} style={{ marginTop: espaciado.sm }}>
            <Text style={ficha.fuerte}>{CARGOS_LEGISLATIVOS[cargo] ?? tituloDesdeMayusculas(cargo)}</Text>
            {personas.map((c) => {
              const ir = irAPersona(navigation, c);
              return (
                <Text key={c.id} style={[ficha.texto, { marginTop: 5 }, ir && { color: colors.primario }]} onPress={ir}>
                  {c.posicion !== null ? `${c.posicion}. ` : ""}
                  {nombreLegible(c.nombreCompleto)}
                  {c.subcategoria.startsWith("SUPLENTE") && <Text style={ficha.secundario}> · suplente</Text>}
                </Text>
              );
            })}
          </View>
        ))}
    </Tarjeta>
  );
}

function Legislativa({ eleccion, navigation }: { eleccion: Eleccion; navigation: Navegacion }) {
  const [provincia, setProvincia] = useState<string | null>(null);
  const [eligiendo, setEligiendo] = useState(false);
  const { data } = useQuery({
    queryKey: ["candidaturas-por-distrito", eleccion.id],
    queryFn: () => apiClient.listarCandidaturasPorDistrito(eleccion.id),
  });
  if (!data) return <Cargando />;
  if (data.distritos.length === 0) return <SinListas />;
  const distritos = data.distritos
    .map((d) => ({ ...d, nombre: nombreDistrito(d.distrito) }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
  const actual = distritos.find((d) => d.nombre === provincia) ?? distritos[0];
  return (
    <>
      <Subtitulo>Listas por provincia</Subtitulo>
      <Pressable
        onPress={() => setEligiendo(!eligiendo)}
        style={estilos.selector}
        accessibilityRole="button"
        accessibilityLabel={`Provincia: ${actual.nombre}. Cambiar`}
        accessibilityState={{ expanded: eligiendo }}
      >
        <Text style={[ficha.fuerte, { flex: 1 }]}>{actual.nombre}</Text>
        <View style={eligiendo && { transform: [{ rotate: "180deg" }] }}>
          <Icono nombre="desplegar" tamano={20} color={colors.textoSecundario} />
        </View>
      </Pressable>
      {eligiendo && (
        <View style={estilos.provincias}>
          {distritos.map((d) => (
            <Pressable
              key={d.nombre}
              onPress={() => {
                setProvincia(d.nombre);
                setEligiendo(false);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: d === actual }}
              style={[estilos.provincia, d === actual && { backgroundColor: colors.primarioSuave }]}
            >
              <Text style={d === actual ? [ficha.fuerte, { color: colors.primario }] : ficha.texto}>{d.nombre}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <Text style={[ficha.secundario, { marginVertical: espaciado.md }]}>{actual.agrupaciones.length} listas</Text>
      {actual.agrupaciones.map((g) => (
        <TarjetaLista
          key={`${actual.nombre}-${g.agrupacionNombre}`}
          grupo={g}
          anio={eleccion.anio}
          navigation={navigation}
        />
      ))}
    </>
  );
}

function SinListas() {
  return (
    <View style={estilos.vacio}>
      <Text style={ficha.fuerte}>No tenemos las listas de esta elección.</Text>
      <Text style={ficha.secundario}>
        La Cámara Nacional Electoral publica las listas completas de legisladores recién desde 2017.
      </Text>
    </View>
  );
}

export function EleccionDetalleScreen({ route, navigation }: Props) {
  const { eleccionId } = route.params;
  const { bottom } = useSafeAreaInsets();
  const [elegidos, setElegidos] = useState<string[]>([]);
  const { data: eleccion } = useQuery({
    queryKey: ["eleccion", eleccionId],
    queryFn: () => apiClient.obtenerEleccion(eleccionId),
  });
  if (!eleccion) return <Cargando />;

  return (
    <View style={ficha.fondo}>
      <Pagina>
        <Portada
          color={eleccion.partidoGanador?.colorHex ?? eleccion.gobernaba?.partido?.colorHex}
          titulo={eleccion.nombre}
        >
          <Text style={ficha.texto}>{resumenEleccion(eleccion)}</Text>
          {eleccion.conPropuestas && eleccion.tipo === "PRESIDENCIAL" && (
            <>
              <Boton
                titulo="Hacer el test de afinidad"
                onPress={() => navigation.navigate("Afinidad", { eleccionId })}
              />
              {new Date(eleccion.fecha) < new Date() && (
                <Text style={ficha.secundario}>
                  Esta elección ya pasó: el test usa las plataformas que presentaron los partidos ese año.
                </Text>
              )}
            </>
          )}
        </Portada>
        <Eventos
          eleccionId={eleccionId}
          onLegislador={(legisladorId) => navigation.navigate("LegisladorDetalle", { legisladorId })}
        />
        {eleccion.tipo === "LEGISLATIVA" && !eleccion.conPropuestas ? (
          <Legislativa eleccion={eleccion} navigation={navigation} />
        ) : (
          <Candidatos
            eleccion={eleccion}
            elegidos={elegidos}
            alternar={(id) => setElegidos((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))}
            navigation={navigation}
          />
        )}
      </Pagina>
      {elegidos.length > 0 && (
        <View style={[estilos.barraComparar, { paddingBottom: bottom + espaciado.md }]}>
          <Text style={[ficha.secundario, { flex: 1 }]}>
            {elegidos.length === 1 ? "Marcá al menos uno más" : `${elegidos.length} elegidos`}
          </Text>
          <Boton
            titulo="Comparar propuestas"
            disabled={elegidos.length < 2}
            onPress={() => navigation.navigate("Comparador", { eleccionId, candidatoIds: elegidos })}
          />
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: { flexDirection: "row", alignItems: "center", gap: espaciado.sm, marginBottom: 4 },
  gano: { backgroundColor: colors.texto, color: "#fff" },
  nombre: { fontSize: 18, lineHeight: 24, fontWeight: "700", color: colors.texto },
  elegir: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44, alignSelf: "flex-start", marginTop: 4 },
  casilla: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.textoSecundario,
    borderRadius: 5,
  },
  casillaMarcada: { backgroundColor: colors.primario, borderColor: colors.primario },
  selector: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: espaciado.md,
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    backgroundColor: colors.superficie,
  },
  provincias: {
    marginTop: 4,
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: colors.superficie,
  },
  provincia: { minHeight: 44, justifyContent: "center", paddingHorizontal: espaciado.md },
  vacio: {
    gap: 4,
    marginTop: espaciado.lg,
    padding: espaciado.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.textoSecundario,
    borderRadius: 6,
  },
  barraComparar: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaciado.md,
    paddingHorizontal: espaciado.lg,
    paddingTop: espaciado.md,
    borderTopWidth: 1,
    borderTopColor: colors.borde,
    backgroundColor: colors.superficie,
  },
});

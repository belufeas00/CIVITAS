import { formulasPresidenciales, resumenEleccion, type Eleccion } from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { apiClient } from "../lib/apiClient";
import { colors, espaciado } from "../theme";
import { Boton } from "./Boton";
import { Icono } from "./Icono";

const CENTRO = 34;

interface Acciones {
  onVerEleccion: (id: string) => void;
  onTest: (id: string) => void;
}

function Formulas({ eleccion }: { eleccion: Eleccion }) {
  const [todas, setTodas] = useState(false);
  const { data, isError } = useQuery({
    queryKey: ["candidaturas-por-partido", eleccion.id],
    queryFn: () => apiClient.listarCandidaturasPorPartido(eleccion.id),
    throwOnError: false,
  });
  if (isError) return <Text style={estilos.detalle}>No pudimos cargar las fórmulas que compitieron.</Text>;
  if (!data) return <Text style={estilos.detalle}>Cargando fórmulas…</Text>;
  const formulas = formulasPresidenciales(eleccion, data);
  if (formulas.length === 0) return null;
  return (
    <View>
      <Text style={estilos.subtitulo}>Compitieron {formulas.length} fórmulas</Text>
      {(todas ? formulas : formulas.slice(0, 5)).map((f) => (
        <View key={f.presidente} style={estilos.formula}>
          <View style={[estilos.formulaColor, { backgroundColor: f.colorHex ?? colors.borde }]} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.texto}>
              <Text style={{ fontWeight: "700" }}>{f.presidente}</Text>
              {f.vicepresidente ? ` y ${f.vicepresidente}` : ""}
            </Text>
            <Text style={estilos.detalle}>{f.agrupacion}</Text>
          </View>
          {f.gano && <Text style={estilos.gano}>Ganó</Text>}
        </View>
      ))}
      {formulas.length > 5 && (
        <Pressable onPress={() => setTodas(!todas)} style={estilos.verMas} accessibilityRole="button">
          <Text style={estilos.enlace}>{todas ? "Ver menos" : `Ver las ${formulas.length}`}</Text>
        </Pressable>
      )}
    </View>
  );
}

function Hito({
  eleccion: e,
  abierto,
  alternar,
  primero,
  ultimo,
  onVerEleccion,
  onTest,
}: { eleccion: Eleccion; abierto: boolean; alternar: () => void; primero: boolean; ultimo: boolean } & Acciones) {
  const presidencial = e.tipo === "PRESIDENCIAL";
  const antes = e.gobernaba?.partido?.colorHex ?? colors.borde;
  const despues = e.partidoGanador?.colorHex ?? antes;
  return (
    <View style={estilos.hito}>
      <Text style={[estilos.anio, presidencial && estilos.anioPresidencial]}>{e.anio}</Text>
      <View style={estilos.riel}>
        {!primero && <View style={[estilos.trazo, { top: 0, height: CENTRO, backgroundColor: despues }]} />}
        {!ultimo && <View style={[estilos.trazo, { top: CENTRO, bottom: 0, backgroundColor: antes }]} />}
        <View
          style={
            presidencial
              ? [estilos.marcaPresidencial, { backgroundColor: despues }]
              : [estilos.marca, { borderColor: despues }]
          }
        />
      </View>
      <View style={[estilos.tarjeta, (presidencial || abierto) && estilos.tarjetaVisible]}>
        <Pressable
          onPress={alternar}
          style={estilos.cabecera}
          accessibilityRole="button"
          accessibilityState={{ expanded: abierto }}
        >
          <View style={{ flex: 1 }}>
            <Text style={presidencial ? estilos.titulo : estilos.texto}>
              {e.ganador ? e.ganador.presidente : presidencial ? e.nombre : "Elección legislativa"}
            </Text>
            <Text style={estilos.detalle}>
              {e.ganador
                ? `Presidencial · ${e.ganador.alianza}`
                : e.gobernaba
                  ? `Gobernaba ${e.gobernaba.presidente}`
                  : e.nombre}
            </Text>
          </View>
          <View style={abierto && { transform: [{ rotate: "180deg" }] }}>
            <Icono nombre="desplegar" tamano={20} color={colors.textoSecundario} />
          </View>
        </Pressable>
        {abierto && (
          <View style={estilos.panel}>
            <Text style={estilos.texto}>{resumenEleccion(e)}</Text>
            {presidencial && <Formulas eleccion={e} />}
            <Boton titulo="Ver la elección" onPress={() => onVerEleccion(e.id)} />
            {e.conPropuestas && presidencial && (
              <Boton titulo="Hacer el test de afinidad" variante="secundario" onPress={() => onTest(e.id)} />
            )}
          </View>
        )}
      </View>
    </View>
  );
}

export function LineaDeTiempo({ elecciones, ...acciones }: { elecciones: Eleccion[] } & Acciones) {
  const ordenadas = [...elecciones].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const [abierta, setAbierta] = useState<string | null | undefined>(
    ordenadas.find((e) => e.tipo === "PRESIDENCIAL")?.id,
  );
  return (
    <View>
      {ordenadas.map((e, i) => (
        <Hito
          key={e.id}
          eleccion={e}
          abierto={abierta === e.id}
          alternar={() => setAbierta(abierta === e.id ? null : e.id)}
          primero={i === 0}
          ultimo={i === ordenadas.length - 1}
          {...acciones}
        />
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  hito: { flexDirection: "row" },
  anio: { width: 44, paddingTop: CENTRO - 10, lineHeight: 20, fontSize: 15, color: colors.textoSecundario },
  anioPresidencial: { fontSize: 17, fontWeight: "700", color: colors.texto },
  riel: { width: 32, alignItems: "center" },
  trazo: { position: "absolute", width: 4, left: 14 },
  marca: {
    width: 14,
    height: 14,
    marginTop: CENTRO - 7,
    borderRadius: 7,
    borderWidth: 3,
    backgroundColor: colors.superficie,
  },
  marcaPresidencial: {
    width: 24,
    height: 24,
    marginTop: CENTRO - 12,
    borderRadius: 12,
    borderWidth: 4,
    borderColor: colors.fondo,
  },
  tarjeta: { flex: 1, marginBottom: 10, borderRadius: 6, borderWidth: 1, borderColor: "transparent" },
  tarjetaVisible: { backgroundColor: colors.superficie, borderColor: colors.borde },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaciado.sm,
    minHeight: CENTRO * 2 - 2,
    paddingHorizontal: espaciado.md,
    paddingVertical: espaciado.sm,
  },
  titulo: { fontSize: 17, fontWeight: "700", color: colors.texto },
  texto: { fontSize: 15, lineHeight: 21, color: colors.texto },
  detalle: { fontSize: 13, lineHeight: 18, color: colors.textoSecundario },
  panel: { gap: espaciado.md, paddingHorizontal: espaciado.md, paddingBottom: espaciado.md },
  subtitulo: { fontSize: 15, fontWeight: "700", color: colors.texto, marginTop: espaciado.xs },
  formula: {
    flexDirection: "row",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borde,
  },
  formulaColor: { width: 12, height: 12, marginTop: 5, borderRadius: 6 },
  gano: { color: "#15803d", fontSize: 13, lineHeight: 21, fontWeight: "700" },
  verMas: { minHeight: 44, justifyContent: "center" },
  enlace: { color: colors.primario, fontWeight: "600" },
});

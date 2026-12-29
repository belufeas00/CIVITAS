import { fechaLarga, type Eleccion, type Portada } from "@civitas/shared";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Navegacion } from "../navigation/types";
import { colors, espaciado } from "../theme";
import { Enlace } from "./Ficha";
import { LineaDeTiempo } from "./LineaDeTiempo";

const FILTROS = [
  { valor: "TODAS", label: "Todas" },
  { valor: "PRESIDENCIAL", label: "Presidenciales" },
  { valor: "LEGISLATIVA", label: "Legislativas" },
  { valor: "PROVINCIAL", label: "Provinciales" },
] as const;

type Props = { elecciones: Eleccion[] | undefined; portada: Portada | undefined; navigation: Navegacion };

export function Cronologia({ elecciones, portada, navigation }: Props) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]["valor"]>("TODAS");
  const proximas = portada?.novedades.find((n) => n.id === "elecciones-provinciales")?.fechas ?? [];
  const visibles = elecciones?.filter((e) => filtro === "TODAS" || e.tipo === filtro);
  return (
    <>
      <Text style={estilos.bajada}>
        Todas las nacionales desde 1983. Tocá un año para ver quién ganó y quiénes compitieron. El color de la línea es
        el del partido que gobernaba.
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={estilos.filtros}>
        <View style={estilos.filaFiltros}>
          {FILTROS.map((f) => (
            <TouchableOpacity
              key={f.valor}
              onPress={() => setFiltro(f.valor)}
              accessibilityRole="button"
              accessibilityState={{ selected: filtro === f.valor }}
              style={[estilos.chip, filtro === f.valor && estilos.chipActivo]}
            >
              <Text style={[estilos.chipTexto, filtro === f.valor && { color: "#fff" }]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {!elecciones && <Text style={estilos.bajada}>Cargando…</Text>}
      {visibles && visibles.length > 0 && (
        <LineaDeTiempo
          key={filtro}
          elecciones={visibles}
          onVerEleccion={(eleccionId) => navigation.navigate("EleccionDetalle", { eleccionId })}
          onTest={(eleccionId) => navigation.navigate("Afinidad", { eleccionId })}
        />
      )}
      {filtro === "PROVINCIAL" && proximas.length > 0 && (
        <>
          <Text style={estilos.bajada}>Próximas elecciones provinciales. Tocá una para ver su fuente oficial.</Text>
          {proximas.map((f) => (
            <Enlace key={f.fecha + f.texto} texto={`${f.texto}: ${fechaLarga(f.fecha)} ↗`} url={f.fuente.url} />
          ))}
        </>
      )}
      {visibles?.length === 0 && (
        <Text style={estilos.bajada}>
          {filtro === "PROVINCIAL"
            ? "Todavía no cargamos los resultados de elecciones provinciales anteriores: cada provincia publica los suyos por separado."
            : "No hay elecciones cargadas."}
        </Text>
      )}
    </>
  );
}

const estilos = StyleSheet.create({
  bajada: { fontSize: 15, lineHeight: 22, color: colors.textoSecundario, marginTop: espaciado.sm },
  filtros: { marginHorizontal: -espaciado.lg, marginTop: espaciado.lg, marginBottom: espaciado.sm, flexGrow: 0 },
  filaFiltros: { flexDirection: "row", gap: espaciado.sm, paddingHorizontal: espaciado.lg },
  chip: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  chipActivo: { backgroundColor: colors.primario, borderColor: colors.primario },
  chipTexto: { fontSize: 14, fontWeight: "600", color: colors.textoSecundario },
});

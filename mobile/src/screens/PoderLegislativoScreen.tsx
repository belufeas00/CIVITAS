import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { Chips, estilos as ficha } from "../components/Ficha";
import { ResultadoLegislativo } from "../components/ResultadoLegislativo";
import { apiClient } from "../lib/apiClient";
import { useBusqueda } from "../lib/useBusqueda";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type FiltroTipo = "TODO" | "LEY" | "PROYECTO";
const FILTROS: { valor: FiltroTipo; label: string }[] = [
  { valor: "TODO", label: "Todo" },
  { valor: "LEY", label: "Leyes" },
  { valor: "PROYECTO", label: "En trámite" },
];
const POR_PAGINA = 20;

type Props = NativeStackScreenProps<RootStackParamList, "PoderLegislativo">;

export function PoderLegislativoScreen({ navigation, route }: Props) {
  const [tipo, setTipo] = useState<FiltroTipo>("TODO");
  const { texto, setTexto, buscado } = useBusqueda(route.params?.query);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["actividad-legislativa-mobile", tipo, buscado],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      apiClient.listarActividadLegislativa({
        tipo: tipo === "TODO" ? undefined : tipo,
        query: buscado || undefined,
        pagina: pageParam,
        porPagina: POR_PAGINA,
      }),
    getNextPageParam: (ultima) =>
      ultima.pagina * ultima.porPagina < ultima.total && ultima.pagina < 100 ? ultima.pagina + 1 : undefined,
  });

  const items = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <FlatList
      style={estilos.contenedor}
      contentContainerStyle={{ padding: espaciado.lg }}
      data={items}
      keyExtractor={(i) => `${i.tipo}-${i.id}`}
      onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={
        <View style={{ marginBottom: espaciado.md }}>
          <Chips opciones={FILTROS} elegidos={[tipo]} onElegir={setTipo} />
          <TextInput
            style={[ficha.input, { marginTop: espaciado.md }]}
            placeholderTextColor={colors.textoSecundario}
            placeholder="Buscar (ej: ley bases, 27.742)"
            value={texto}
            onChangeText={setTexto}
          />
          {data && <Text style={estilos.secundario}>{data.pages[0].total.toLocaleString("es-AR")} resultados</Text>}
          {data?.pages[0].catalogo && (
            <Text style={estilos.secundario}>
              El catálogo oficial (Infoleg) hoy llega hasta la ley{" "}
              {Number(data.pages[0].catalogo.numeroLey).toLocaleString("es-AR")}. Las posteriores se suman cuando las
              publica.
            </Text>
          )}
          {isLoading && <Text style={estilos.secundario}>Cargando…</Text>}
        </View>
      }
      renderItem={({ item }) => (
        <ResultadoLegislativo
          item={item}
          onPress={() => navigation.navigate("ActividadDetalle", { tipo: item.tipo, id: item.id })}
        />
      )}
      ListEmptyComponent={!isLoading ? <Text style={estilos.secundario}>No hay resultados.</Text> : null}
      ListFooterComponent={isFetchingNextPage ? <Text style={estilos.secundario}>Cargando más…</Text> : null}
    />
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.fondo },
  secundario: { color: colors.textoSecundario, marginTop: 4 },
});

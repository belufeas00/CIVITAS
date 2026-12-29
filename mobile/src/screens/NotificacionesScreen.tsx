import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { NombreIcono, Notificacion } from "@civitas/shared";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Icono } from "../components/Icono";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import { navegarPorEnlace, PUSH_DISPONIBLE } from "../lib/push";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

const ICONO: Record<Notificacion["tipo"], NombreIcono> = {
  VOTACION_LEGISLADOR_FAVORITO: "legisladores",
  PROPUESTA_FAVORITA_ACTUALIZADA: "temas",
  CALENDARIO_ELECTORAL: "agenda",
  RECLAMO_NUEVO: "debate",
  RECLAMO_RESPONDIDO: "debate",
};

type Props = NativeStackScreenProps<RootStackParamList, "Notificaciones">;

export function NotificacionesScreen({ navigation }: Props) {
  const queryClient = useQueryClient();
  const { data, isLoading, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ["notificaciones-mobile"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => apiClient.listarNotificaciones(pageParam, 20),
    getNextPageParam: (u) => (u.pagina * u.porPagina < u.total ? u.pagina + 1 : undefined),
  });
  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: ["notificaciones-mobile"] });
    queryClient.invalidateQueries({ queryKey: ["notificaciones-no-leidas"] });
  };
  const marcarTodas = useMutation({
    mutationFn: () => apiClient.marcarTodasLasNotificacionesLeidas(),
    onSuccess: invalidar,
  });

  const items = data?.pages.flatMap((p) => p.notificaciones) ?? [];
  const noLeidas = data?.pages[0]?.noLeidas ?? 0;

  async function abrir(n: Notificacion) {
    if (!n.leida) {
      await apiClient.marcarNotificacionLeida(n.id).catch(() => {});
      invalidar();
    }
    navegarPorEnlace(navigation, n.enlace);
  }

  return (
    <FlatList
      style={estilos.contenedor}
      contentContainerStyle={{ padding: espaciado.lg }}
      data={items}
      keyExtractor={(n) => n.id}
      onEndReached={() => hasNextPage && fetchNextPage()}
      ListHeaderComponent={
        <View style={{ marginBottom: espaciado.md }}>
          {!PUSH_DISPONIBLE && (
            <Text style={estilos.secundario}>
              En la versión web no hay notificaciones push; acá ves los mismos avisos que llegarían al celular.
            </Text>
          )}
          {noLeidas > 0 && (
            <TouchableOpacity onPress={() => marcarTodas.mutate()} disabled={marcarTodas.isPending}>
              <Text style={estilos.link}>Marcar todas como leídas ({noLeidas})</Text>
            </TouchableOpacity>
          )}
          {isLoading && <Text style={estilos.secundario}>Cargando…</Text>}
        </View>
      }
      ListEmptyComponent={!isLoading ? <Text style={estilos.secundario}>Todavía no tenés notificaciones.</Text> : null}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => abrir(item)}>
          <Tarjeta
            style={[
              { flexDirection: "row", gap: espaciado.sm },
              !item.leida && estilos.noLeida,
              item.leida && { opacity: 0.6 },
            ]}
          >
            <Icono nombre={ICONO[item.tipo]} />
            <View style={{ flex: 1 }}>
              <Text style={estilos.titulo}>{item.titulo}</Text>
              <Text style={{ color: colors.texto, marginTop: 2 }}>{item.cuerpo}</Text>
              <Text style={estilos.secundario}>{new Date(item.creadaEn).toLocaleString("es-AR")}</Text>
            </View>
          </Tarjeta>
        </TouchableOpacity>
      )}
    />
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.fondo },
  titulo: { fontWeight: "700", color: colors.texto },
  secundario: { color: colors.textoSecundario, marginTop: 4 },
  link: { color: colors.primario, fontWeight: "600" },
  noLeida: { borderLeftWidth: 3, borderLeftColor: colors.primario },
});

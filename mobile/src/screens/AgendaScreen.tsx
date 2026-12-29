import { diasDelMes, hoyEnArgentina, nombreDeDia, nombreDeMes, type TipoActividadPolitica } from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { Boton } from "../components/Boton";
import { Calendario } from "../components/Calendario";
import { Chips, Enlace, estilos as ficha, Pagina, Subtitulo } from "../components/Ficha";
import { ETIQUETA_TIPO_ACTIVIDAD, ListaActividades } from "../components/ListaActividades";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Agenda">;

const TIPOS: { valor: TipoActividadPolitica | ""; label: string }[] = [
  { valor: "", label: "Todas" },
  ...(Object.keys(ETIQUETA_TIPO_ACTIVIDAD) as TipoActividadPolitica[]).map((t) => ({
    valor: t,
    label: ETIQUETA_TIPO_ACTIVIDAD[t],
  })),
];

export function AgendaScreen({ navigation, route }: Props) {
  const hoy = hoyEnArgentina();
  const [tipo, setTipo] = useState<TipoActividadPolitica | "">("");
  const [query, setQuery] = useState(route.params?.query ?? "");
  const [mes, setMes] = useState(hoy.slice(0, 7));
  const [dia, setDia] = useState<string | null>(null);
  const texto = query.trim();
  const [desde, hasta] = dia ? [dia, dia] : texto ? [] : [`${mes}-01`, diasDelMes(mes).dias.at(-1)];

  const { data: cantidades } = useQuery({
    queryKey: ["actividades-por-dia", mes, tipo, texto],
    queryFn: () => apiClient.contarActividadesPorDia(mes, { tipo: tipo || undefined, query: texto || undefined }),
  });
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["actividades", tipo, texto, desde, hasta],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      apiClient.listarActividades({
        tipo: tipo || undefined,
        query: texto || undefined,
        desde,
        hasta,
        pagina: pageParam,
      }),
    getNextPageParam: (u) => (u.pagina * u.porPagina < u.total ? u.pagina + 1 : undefined),
  });

  return (
    <Pagina>
      <Chips deslizable opciones={TIPOS} elegidos={[tipo]} onElegir={setTipo} />
      <TextInput
        style={[ficha.input, { marginVertical: espaciado.md }]}
        placeholderTextColor={colors.textoSecundario}
        placeholder="Buscar título o persona"
        value={query}
        onChangeText={(t) => {
          setQuery(t);
          setDia(null);
        }}
      />
      <Calendario
        mes={mes}
        hoy={hoy}
        dia={dia}
        cantidades={cantidades ?? {}}
        alCambiarMes={(nuevo) => {
          setMes(nuevo);
          setDia(null);
        }}
        alElegirDia={setDia}
      />
      <Subtitulo>
        {dia ? nombreDeDia(dia) : texto ? "Resultados de todas las fechas" : nombreDeMes(mes)}
        {data && ` · ${data.pages[0].total}`}
      </Subtitulo>
      {dia && <Enlace texto={texto ? "Ver todas las fechas" : "Ver todo el mes"} onPress={() => setDia(null)} />}
      {isLoading ? (
        <Text style={ficha.secundario}>Cargando…</Text>
      ) : (
        <ListaActividades
          actividades={data?.pages.flatMap((p) => p.actividades) ?? []}
          vacio="No hay actividades cargadas para esta búsqueda."
          onLegislador={(id) => navigation.navigate("LegisladorDetalle", { legisladorId: id })}
        />
      )}
      {hasNextPage && (
        <View style={{ marginTop: espaciado.sm }}>
          <Boton titulo="Ver más" variante="secundario" onPress={() => fetchNextPage()} cargando={isFetchingNextPage} />
        </View>
      )}
    </Pagina>
  );
}

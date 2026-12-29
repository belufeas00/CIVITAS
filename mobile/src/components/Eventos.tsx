import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { apiClient } from "../lib/apiClient";
import { colors, espaciado } from "../theme";
import { Subtitulo } from "./Ficha";
import { ListaActividades } from "./ListaActividades";

export function Eventos({
  onLegislador,
  sinTitulo,
  ...filtro
}: {
  sinTitulo?: boolean;
  eleccionId?: string;
  candidatoId?: string;
  onLegislador: (legisladorId: string) => void;
}) {
  const [porPagina, setPorPagina] = useState(10);
  const { data } = useQuery({
    queryKey: ["eventos", filtro, porPagina],
    queryFn: () => apiClient.listarActividades({ ...filtro, porPagina }),
    placeholderData: (anterior) => anterior,
    throwOnError: false,
  });
  if (!data?.actividades.length) return null;
  return (
    <View style={!sinTitulo && { marginTop: espaciado.lg }}>
      {!sinTitulo && <Subtitulo>Eventos</Subtitulo>}
      <ListaActividades actividades={data.actividades} vacio="" onLegislador={onLegislador} />
      {porPagina < 50 && data.total > porPagina && (
        <Pressable onPress={() => setPorPagina(50)} style={{ paddingVertical: espaciado.sm }}>
          <Text style={{ color: colors.primario, fontWeight: "700" }}>Ver más ({data.total} en total)</Text>
        </Pressable>
      )}
    </View>
  );
}

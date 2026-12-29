import { FUENTES_DE_DATOS, ultimaConsulta } from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Text } from "react-native";
import { Enlace, estilos as ficha, Pagina } from "../components/Ficha";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Fuentes">;

export function FuentesScreen({ navigation }: Props) {
  const { data: estados = [] } = useQuery({
    queryKey: ["fuentes"],
    queryFn: () => apiClient.listarEstadoFuentes(),
    throwOnError: false,
  });
  return (
    <Pagina>
      <Text style={[ficha.texto, { marginBottom: espaciado.lg }]}>
        Estas son las bases de datos y los sitios que usa CIVITAS. Podés entrar a cada uno y comprobar la información.
      </Text>
      {FUENTES_DE_DATOS.map((f) => {
        const consulta = ultimaConsulta(f, estados);
        return (
          <Tarjeta key={f.datos}>
            <Text style={ficha.fuerte}>{f.datos}</Text>
            <Text style={ficha.secundario}>{f.organismo}</Text>
            {f.sitios.map((s) => (
              <Enlace key={s.nombre} texto={`${s.nombre} ↗`} url={s.url} />
            ))}
            <Text style={ficha.texto}>
              {f.actualizacion}
              {consulta && ` Última actualización: ${new Date(consulta).toLocaleDateString("es-AR")}.`}
            </Text>
            {f.limite && (
              <Text style={[ficha.secundario, { marginTop: espaciado.sm }]}>A tener en cuenta: {f.limite}</Text>
            )}
          </Tarjeta>
        );
      })}
      <Enlace texto="¿Encontraste un dato equivocado? Avisanos" onPress={() => navigation.navigate("Reclamos")} />
    </Pagina>
  );
}

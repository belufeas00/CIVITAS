import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Text, TextInput } from "react-native";
import { Cargando, estilos as ficha, Pagina, Subtitulo } from "../components/Ficha";
import { ResultadoPersona } from "../components/ResultadoPersona";
import { apiClient } from "../lib/apiClient";
import { useBusqueda } from "../lib/useBusqueda";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Politicos">;

export function PoliticosScreen({ navigation, route }: Props) {
  const { texto, setTexto, buscado } = useBusqueda(route.params?.nombre);
  const { data } = useQuery({
    queryKey: ["personas", buscado],
    queryFn: () => apiClient.buscarPersonas(buscado),
    placeholderData: (anterior) => anterior,
  });

  return (
    <Pagina>
      <Text style={[ficha.secundario, { marginBottom: espaciado.md }]}>
        Buscá a legisladores, candidatos y funcionarios para ver sus cargos, candidaturas y votos.
      </Text>
      <TextInput
        style={ficha.input}
        placeholder="Nombre o apellido"
        placeholderTextColor={colors.textoSecundario}
        accessibilityLabel="Nombre o apellido"
        autoCorrect={false}
        value={texto}
        onChangeText={setTexto}
      />
      {!data ? (
        <Cargando />
      ) : (
        <>
          <Subtitulo>
            {buscado ? `${data.total} ${data.total === 1 ? "resultado" : "resultados"}` : "Con trayectoria completa"}
          </Subtitulo>
          {!!buscado && data.total === 0 && (
            <Text style={ficha.texto}>
              No encontramos a nadie con ese nombre. Escribí al menos 3 letras o probá solo con el apellido.
            </Text>
          )}
          {data.total > data.personas.length && (
            <Text style={[ficha.secundario, { marginBottom: espaciado.sm }]}>
              Mostramos los primeros {data.personas.length}. Agregá el nombre para encontrarlo más rápido.
            </Text>
          )}
          {data.personas.map((p) => (
            <ResultadoPersona
              key={`${p.tipo}-${p.id}-${p.nombre}`}
              persona={p}
              navigation={navigation}
              marcarTrayectoria={!!buscado}
            />
          ))}
        </>
      )}
    </Pagina>
  );
}

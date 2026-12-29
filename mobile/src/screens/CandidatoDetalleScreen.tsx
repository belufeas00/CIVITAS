import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Image, Pressable, Text } from "react-native";
import { BotonFavorito } from "../components/BotonFavorito";
import { Eventos } from "../components/Eventos";
import { Cargando, ChipPartido, estilos as ficha, Pagina, Pestanas, Portada } from "../components/Ficha";
import { Historial } from "../components/Historial";
import { Propuestas } from "../components/Propuestas";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "CandidatoDetalle">;

export function CandidatoDetalleScreen({ route, navigation }: Props) {
  const { candidatoId } = route.params;
  const { data: candidato } = useQuery({
    queryKey: ["candidato", candidatoId],
    queryFn: () => apiClient.obtenerCandidato(candidatoId),
  });
  const { data: propuestas } = useQuery({
    queryKey: ["propuestas-partido", candidato?.partido.id],
    queryFn: () => apiClient.listarPropuestas({ partidoId: candidato!.partido.id }),
    enabled: !!candidato,
  });
  const { data: eventos } = useQuery({
    queryKey: ["eventos", { candidatoId }, 10],
    queryFn: () => apiClient.listarActividades({ candidatoId, porPagina: 10 }),
    throwOnError: false,
  });
  const { data: persona } = useQuery({
    queryKey: ["persona", candidatoId],
    queryFn: () => apiClient.obtenerPersona(candidatoId),
    throwOnError: false,
    retry: false,
  });
  if (!candidato || !propuestas) return <Cargando />;
  const actuales = persona?.cargosPublicos.filter((c) => !c.hasta) ?? [];
  const nombre = `${candidato.nombre} ${candidato.apellido}`;

  return (
    <Pagina>
      <Portada
        color={candidato.partido.colorHex}
        titulo={nombre}
        accion={<BotonFavorito tipo="candidato" id={candidato.id} />}
        arriba={
          <>
            {candidato.fotoUrl && (
              <Image
                source={{ uri: candidato.fotoUrl }}
                accessibilityLabel={`Foto de ${nombre}`}
                style={{ width: 96, height: 96, borderRadius: 48 }}
              />
            )}
            <Pressable
              hitSlop={10}
              style={{ alignSelf: "flex-start" }}
              accessibilityRole="button"
              accessibilityLabel={`Partido: ${candidato.partido.nombre}`}
              onPress={() => navigation.navigate("PartidoDetalle", { partidoId: candidato.partido.id })}
            >
              <ChipPartido partido={candidato.partido} />
            </Pressable>
          </>
        }
      >
        {actuales.length > 0 && <Text style={ficha.fuerte}>Hoy: {actuales.map((c) => c.cargo).join(" · ")}</Text>}
        {candidato.biografia && <Text style={ficha.texto}>{candidato.biografia}</Text>}
        {candidato.companeroFormula && (
          <Text style={ficha.secundario}>
            Vice: {candidato.companeroFormula}
            {candidato.companeroFormulaBiografia ? `. ${candidato.companeroFormulaBiografia}` : ""}
          </Text>
        )}
      </Portada>
      <Pestanas
        pestanas={[
          {
            id: "propuestas",
            titulo: "Propuestas",
            cantidad: propuestas.length,
            contenido: <Propuestas propuestas={propuestas} />,
          },
          ...(persona
            ? [
                {
                  id: "trayectoria",
                  titulo: "Trayectoria",
                  contenido: (
                    <Historial
                      {...persona}
                      onOrganismo={(organismoId) => navigation.navigate("OrganismoDetalle", { organismoId })}
                    />
                  ),
                },
              ]
            : []),
          ...(eventos?.total
            ? [
                {
                  id: "eventos",
                  titulo: "Eventos",
                  cantidad: eventos.total,
                  contenido: (
                    <Eventos
                      sinTitulo
                      candidatoId={candidatoId}
                      onLegislador={(legisladorId) => navigation.navigate("LegisladorDetalle", { legisladorId })}
                    />
                  ),
                },
              ]
            : []),
        ]}
      />
    </Pagina>
  );
}

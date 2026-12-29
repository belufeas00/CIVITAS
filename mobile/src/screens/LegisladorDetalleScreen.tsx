import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { fechaSinHora, leyesVotadas, nombreDistrito, nombreLegible, tituloDesdeMayusculas } from "@civitas/shared";
import { BotonFavorito } from "../components/BotonFavorito";
import {
  Cargando,
  Chips,
  estilos as ficha,
  Pagina,
  Pestanas,
  Portada,
  Subtitulo,
  type Pestana,
} from "../components/Ficha";
import { Historial } from "../components/Historial";
import { ListaActividades } from "../components/ListaActividades";
import { Propuestas } from "../components/Propuestas";
import { Tarjeta } from "../components/Tarjeta";
import { BarraVotos, ChipVoto } from "../components/Votos";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "LegisladorDetalle">;
const POR_PAGINA = 15;

const NOMBRE_CAMARA: Record<string, string> = {
  DIPUTADOS: "Diputados",
  SENADO: "Senado",
};

export function LegisladorDetalleScreen({ route, navigation }: Props) {
  const { legisladorId } = route.params;
  const [pagina, setPagina] = useState(1);
  const [soloLeyes, setSoloLeyes] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["legislador", legisladorId, pagina, soloLeyes],
    queryFn: () => apiClient.obtenerLegislador(legisladorId, pagina, POR_PAGINA, soloLeyes),
    placeholderData: (anterior) => anterior,
  });

  function cambiarFiltro(valor: boolean) {
    setSoloLeyes(valor);
    setPagina(1);
  }

  const { data: propuestas } = useQuery({
    queryKey: ["propuestas-partido", data?.candidato?.partido.id],
    queryFn: () => apiClient.listarPropuestas({ partidoId: data!.candidato!.partido.id }),
    enabled: !!data?.candidato,
  });

  if (isLoading || !data) return <Cargando />;

  const { legislador: l, candidato } = data;
  const totalPaginas = Math.max(1, Math.ceil(data.total / POR_PAGINA));
  const pestanas: Pestana[] = [];
  if (data.total > 0 || soloLeyes) {
    pestanas.push({
      id: "votos",
      titulo: "Votos",
      cantidad: Object.values(data.resumenVotos).reduce((a, b) => a + b, 0),
      contenido: (
        <View style={{ gap: espaciado.md }}>
          <BarraVotos conteo={data.resumenVotos} />
          <Chips
            opciones={[
              { valor: "todas", label: "Todas" },
              { valor: "leyes", label: `Solo leyes sancionadas (${data.totalVotosEnLeyes})` },
            ]}
            elegidos={[soloLeyes ? "leyes" : "todas"]}
            onElegir={(v) => cambiarFiltro(v === "leyes")}
          />
          {soloLeyes && data.total === 0 && (
            <Text style={ficha.secundario}>Ninguna de sus votaciones está vinculada a una ley sancionada.</Text>
          )}
          <View>
            {data.historial.map((v) => (
              <Pressable
                key={v.votacionId}
                accessibilityRole="button"
                onPress={() => navigation.push("VotacionDetalle", { camara: v.camara, actaId: v.actaIdOrigen })}
              >
                <Tarjeta style={estilos.voto}>
                  <View style={estilos.meta}>
                    <ChipVoto voto={v.voto} />
                    <Text style={ficha.secundario}>{fechaSinHora(v.fecha)}</Text>
                  </View>
                  <Text style={ficha.fuerte}>{v.titulo}</Text>
                  <Text style={ficha.secundario}>
                    Resultado: {v.resultado.toLowerCase()}
                    {v.leyes.length > 0 && ` · ${leyesVotadas(v.leyes)}`}
                  </Text>
                </Tarjeta>
              </Pressable>
            ))}
          </View>
          {totalPaginas > 1 && (
            <View style={estilos.paginacion}>
              <Pressable
                disabled={pagina <= 1}
                onPress={() => setPagina((p) => p - 1)}
                accessibilityRole="button"
                style={[ficha.enlace, pagina <= 1 && { opacity: 0.4 }]}
              >
                <Text style={ficha.enlaceTexto}>← Anterior</Text>
              </Pressable>
              <Text style={ficha.secundario}>
                Página {pagina} de {totalPaginas}
              </Text>
              <Pressable
                disabled={pagina >= totalPaginas}
                onPress={() => setPagina((p) => p + 1)}
                accessibilityRole="button"
                style={[ficha.enlace, pagina >= totalPaginas && { opacity: 0.4 }]}
              >
                <Text style={ficha.enlaceTexto}>Siguiente →</Text>
              </Pressable>
            </View>
          )}
        </View>
      ),
    });
  }
  if (candidato) {
    pestanas.push({
      id: "propuestas",
      titulo: "Propuestas",
      cantidad: propuestas?.length,
      contenido: <Propuestas propuestas={propuestas ?? []} />,
    });
  }
  if (
    data.trayectoria.length + data.cargosPublicos.length + data.candidaturas.length + data.historialBloques.length >
    0
  ) {
    pestanas.push({
      id: "trayectoria",
      titulo: "Trayectoria",
      contenido: (
        <>
          <Historial
            trayectoria={data.trayectoria}
            cargosPublicos={data.cargosPublicos}
            candidaturas={data.candidaturas}
            onOrganismo={(organismoId) => navigation.navigate("OrganismoDetalle", { organismoId })}
          />
          {data.historialBloques.length > 0 && (
            <>
              <Subtitulo>Bloques por los que pasó</Subtitulo>
              {data.historialBloques.map((b) => (
                <Tarjeta key={`${b.bloque}-${b.desde}`} style={{ marginTop: espaciado.sm }}>
                  <Text style={ficha.fuerte}>{tituloDesdeMayusculas(b.bloque)}</Text>
                  <Text style={ficha.secundario}>
                    {fechaSinHora(b.desde)} → {fechaSinHora(b.hasta)} · {b.votos} votos
                  </Text>
                </Tarjeta>
              ))}
            </>
          )}
        </>
      ),
    });
  }
  if (data.actividadesRecientes.length > 0) {
    pestanas.push({
      id: "actividad",
      titulo: "Actividad reciente",
      contenido: (
        <ListaActividades
          actividades={data.actividadesRecientes}
          vacio=""
          onLegislador={(id) => navigation.push("LegisladorDetalle", { legisladorId: id })}
        />
      ),
    });
  }

  return (
    <Pagina>
      <Portada
        color={candidato?.partido.colorHex ?? colors.primario}
        titulo={nombreLegible(l.nombreCompleto)}
        accion={<BotonFavorito tipo="legislador" id={l.id} />}
        arriba={
          <View style={[estilos.meta, { marginBottom: 0 }]}>
            <Text style={[ficha.etiqueta, { backgroundColor: colors.primario, color: "#fff" }]}>
              {NOMBRE_CAMARA[l.camara]}
            </Text>
            {data.esOficialismo && (
              <Text style={[ficha.etiqueta, { backgroundColor: "#dbeafe", color: "#1e3a8a" }]}>Oficialismo</Text>
            )}
          </View>
        }
      >
        <Text style={ficha.texto}>
          {l.bloqueActual ? tituloDesdeMayusculas(l.bloqueActual) : "Bloque sin datos"}
          {l.distrito ? ` · ${nombreDistrito(l.distrito)}` : ""}
        </Text>
        {l.partidoOAlianza && (
          <Text style={ficha.secundario}>Electo por {tituloDesdeMayusculas(l.partidoOAlianza)}</Text>
        )}
        {candidato?.biografia && <Text style={ficha.texto}>{candidato.biografia}</Text>}
        {candidato?.companeroFormula && (
          <Text style={ficha.secundario}>
            Vice: {candidato.companeroFormula}
            {candidato.companeroFormulaBiografia ? `. ${candidato.companeroFormulaBiografia}` : ""}
          </Text>
        )}
      </Portada>
      <Pestanas pestanas={pestanas} />
    </Pagina>
  );
}

const estilos = StyleSheet.create({
  meta: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: espaciado.sm, marginBottom: 6 },
  voto: { padding: espaciado.md, marginBottom: espaciado.sm },
  paginacion: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});

import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { nombreLegible, type NodoOrganigrama, type PoderEstado, type TipoOrganismo } from "@civitas/shared";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Chips, Subtitulo } from "../components/Ficha";
import { Icono } from "../components/Icono";
import { Organigrama } from "../components/Organigrama";
import { ListaActividades } from "../components/ListaActividades";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado, fuenteTitulos } from "../theme";

const PODERES: { valor: PoderEstado | ""; label: string }[] = [
  { valor: "", label: "Todos" },
  { valor: "EJECUTIVO", label: "Ejecutivo" },
  { valor: "LEGISLATIVO", label: "Legislativo" },
  { valor: "JUDICIAL", label: "Judicial" },
  { valor: "EXTRAPODER", label: "Extrapoder" },
];

const ETIQUETA_TIPO: Record<TipoOrganismo, string> = {
  PRESIDENCIA: "Presidencia",
  JEFATURA_DE_GABINETE: "Jefatura de Gabinete",
  MINISTERIO: "Ministerio",
  SECRETARIA: "Secretaría",
  SUBSECRETARIA: "Subsecretaría",
  ORGANISMO_DESCENTRALIZADO: "Organismo descentralizado",
  EMPRESA_ESTATAL: "Empresa estatal",
  CAMARA_LEGISLATIVA: "Cámara legislativa",
  COMISION: "Comisión",
  TRIBUNAL: "Tribunal",
  OTRO: "Otro",
};

function Nodo({ nodo, nivel, onAbrir }: { nodo: NodoOrganigrama; nivel: number; onAbrir: (id: string) => void }) {
  const [abierto, setAbierto] = useState(nivel < 1);
  return (
    <View
      style={{
        marginLeft: nivel === 0 ? 0 : espaciado.md,
        borderLeftWidth: nivel === 0 ? 0 : 1,
        borderLeftColor: colors.borde,
        paddingLeft: nivel === 0 ? 0 : espaciado.sm,
      }}
    >
      <View style={estilos.filaNodo}>
        {nodo.hijos.length > 0 ? (
          <TouchableOpacity
            onPress={() => setAbierto(!abierto)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityState={{ expanded: abierto }}
            accessibilityLabel={`Dependencias de ${nodo.nombre}`}
          >
            <View style={[estilos.flecha, !abierto && { transform: [{ rotate: "-90deg" }] }]}>
              <Icono nombre="desplegar" tamano={18} color={colors.textoSecundario} />
            </View>
          </TouchableOpacity>
        ) : (
          <View style={estilos.flecha} />
        )}
        <TouchableOpacity style={{ flex: 1 }} onPress={() => onAbrir(nodo.id)}>
          <Text style={estilos.nombre}>
            {nodo.nombre}
            {nodo.sigla ? ` (${nodo.sigla})` : ""}
          </Text>
          <Text style={estilos.secundario}>
            {ETIQUETA_TIPO[nodo.tipo]}
            {nodo.titulares.length > 0 &&
              ` · ${nodo.titulares.map((t) => `${t.cargo}: ${nombreLegible(t.personaNombre)}`).join(" · ")}`}
          </Text>
        </TouchableOpacity>
      </View>
      {abierto && nodo.hijos.map((h) => <Nodo key={h.id} nodo={h} nivel={nivel + 1} onAbrir={onAbrir} />)}
    </View>
  );
}

type Props = NativeStackScreenProps<RootStackParamList, "Estado">;

export function EstadoScreen({ navigation }: Props) {
  const [poder, setPoder] = useState<PoderEstado | "">("");
  const { data: arbol, isLoading } = useQuery({
    queryKey: ["organigrama", poder],
    queryFn: () => apiClient.obtenerOrganigrama(poder || undefined),
  });

  return (
    <ScrollView style={estilos.contenedor} contentContainerStyle={{ padding: espaciado.lg }}>
      <View style={{ marginBottom: espaciado.md }}>
        <Chips deslizable opciones={PODERES} elegidos={[poder]} onElegir={setPoder} />
      </View>
      <TouchableOpacity onPress={() => navigation.navigate("Agenda")}>
        <Text style={estilos.link}>Ver agenda de actividad política →</Text>
      </TouchableOpacity>
      {isLoading && <Text style={estilos.secundario}>Cargando…</Text>}
      {arbol?.length === 0 && (
        <Text style={estilos.secundario}>Todavía no cargamos el organigrama de esta sección.</Text>
      )}
      {!!arbol?.length && (
        <>
          <Organigrama arbol={arbol} alAbrir={(id) => navigation.navigate("OrganismoDetalle", { organismoId: id })} />
          <Subtitulo>Todos los organismos</Subtitulo>
        </>
      )}
      {arbol?.map((n) => (
        <Nodo
          key={n.id}
          nodo={n}
          nivel={0}
          onAbrir={(id) => navigation.navigate("OrganismoDetalle", { organismoId: id })}
        />
      ))}
    </ScrollView>
  );
}

type PropsOrganismo = NativeStackScreenProps<RootStackParamList, "OrganismoDetalle">;

export function OrganismoDetalleScreen({ route, navigation }: PropsOrganismo) {
  const { data: o } = useQuery({
    queryKey: ["organismo", route.params.organismoId],
    queryFn: () => apiClient.obtenerOrganismo(route.params.organismoId),
  });
  if (!o) return <Text style={{ padding: espaciado.lg }}>Cargando…</Text>;
  const fecha = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "?");

  return (
    <ScrollView style={estilos.contenedor} contentContainerStyle={{ padding: espaciado.lg }}>
      {o.padre && (
        <TouchableOpacity onPress={() => navigation.push("OrganismoDetalle", { organismoId: o.padre!.id })}>
          <Text style={estilos.link}>‹ {o.padre.nombre}</Text>
        </TouchableOpacity>
      )}
      <Text style={estilos.titulo}>
        {o.nombre}
        {o.sigla ? ` (${o.sigla})` : ""}
      </Text>
      <Text style={estilos.secundario}>
        {ETIQUETA_TIPO[o.tipo]} · Poder {o.poder.toLowerCase()}
        {o.normaCreacion ? ` · ${o.normaCreacion}` : ""}
        {o.vigenteHasta ? ` · Disuelto el ${fecha(o.vigenteHasta)}` : ""}
      </Text>
      <Text style={estilos.secundario}>Fuente: {o.fuenteDescripcion}</Text>

      {o.hijos.length > 0 && <Text style={estilos.subtitulo}>Dependencias ({o.hijos.length})</Text>}
      {o.hijos.map((h) => (
        <TouchableOpacity key={h.id} onPress={() => navigation.push("OrganismoDetalle", { organismoId: h.id })}>
          <Tarjeta>
            <Text style={estilos.nombre}>{h.nombre}</Text>
            <Text style={estilos.secundario}>{ETIQUETA_TIPO[h.tipo]}</Text>
          </Tarjeta>
        </TouchableOpacity>
      ))}

      <Text style={estilos.subtitulo}>Quiénes ocuparon sus cargos ({o.cargos.length})</Text>
      {o.cargos.length === 0 && (
        <Text style={estilos.secundario}>Todavía no cargamos titulares para este organismo.</Text>
      )}
      {o.cargos.map((c) => (
        <TouchableOpacity
          key={c.id}
          disabled={!c.legisladorId}
          onPress={() => c.legisladorId && navigation.navigate("LegisladorDetalle", { legisladorId: c.legisladorId })}
        >
          <Tarjeta>
            <Text style={estilos.nombre}>
              {c.cargo}: {nombreLegible(c.personaNombre)}
            </Text>
            <Text style={estilos.secundario}>
              {fecha(c.desde)} → {c.hasta ? fecha(c.hasta) : "en funciones"}
              {c.normaDesignacion ? ` · ${c.normaDesignacion}` : ""}
            </Text>
          </Tarjeta>
        </TouchableOpacity>
      ))}

      <Text style={estilos.subtitulo}>Actividad reciente</Text>
      <ListaActividades
        actividades={o.actividadesRecientes}
        vacio="Sin actividades cargadas para este organismo."
        onLegislador={(id) => navigation.navigate("LegisladorDetalle", { legisladorId: id })}
      />
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.fondo },
  filaNodo: { flexDirection: "row", gap: espaciado.sm, paddingVertical: 6 },
  flecha: { width: 18, height: 20, justifyContent: "center" },
  titulo: { fontSize: 20, fontFamily: fuenteTitulos, fontWeight: "700", color: colors.marino, marginTop: espaciado.sm },
  subtitulo: {
    fontSize: 16,
    fontFamily: fuenteTitulos,
    fontWeight: "700",
    color: colors.marino,
    marginTop: espaciado.lg,
    marginBottom: espaciado.sm,
  },
  nombre: { fontSize: 15, lineHeight: 20, fontWeight: "700", color: colors.texto },
  secundario: { fontSize: 14, lineHeight: 19, color: colors.textoSecundario, marginTop: 2 },
  link: { color: colors.primario, fontWeight: "600", marginBottom: espaciado.md },
});

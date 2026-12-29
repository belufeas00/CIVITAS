import {
  fechaSinHora,
  agruparPor,
  armarVistaPorPartido,
  nombreDistrito,
  nombreLegible,
  sinTildes,
  tituloDesdeMayusculas,
  type Camara,
  type VotacionResumen,
} from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Cargando, Chips, Desplegable, Enlace, estilos as ficha, Pagina, Subtitulo } from "../components/Ficha";
import { Hemiciclo } from "../components/Hemiciclo";
import { Tarjeta } from "../components/Tarjeta";
import { TarjetasVotos } from "../components/TarjetasVotos";
import { VotacionInfo } from "../components/VotacionInfo";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

const COLOR_OTROS = "#b9b8b2";
const CAMARAS: { valor: Camara; label: string }[] = [
  { valor: "DIPUTADOS", label: "Diputados" },
  { valor: "SENADO", label: "Senado" },
];
const NOMBRE: Record<Camara, string> = { DIPUTADOS: "Diputados", SENADO: "Senado" };
const ANIO_DESDE = 2005;
const HOY = 0;

type Props = NativeStackScreenProps<RootStackParamList, "Hemiciclo">;

export function HemicicloScreen({ navigation }: Props) {
  const [camara, setCamara] = useState<Camara>("DIPUTADOS");
  const [anio, setAnio] = useState(HOY);
  const [actaId, setActaId] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const irALegislador = (legisladorId: string) => navigation.navigate("LegisladorDetalle", { legisladorId });

  const anios = useMemo(() => {
    const actual = new Date().getFullYear();
    return [
      { valor: HOY, label: "Hoy" },
      ...Array.from({ length: actual - ANIO_DESDE + 1 }, (_, i) => ({ valor: actual - i, label: String(actual - i) })),
    ];
  }, []);

  const { data: legisladores } = useQuery({
    queryKey: ["legisladores", camara],
    queryFn: () => apiClient.listarLegisladores({ camara, vigente: true }),
  });
  const { data: composicion } = useQuery({
    queryKey: ["composicion", camara, anio],
    queryFn: () => apiClient.obtenerComposicion(camara, anio),
    enabled: anio !== HOY,
  });
  const integrantes = anio === HOY ? legisladores : composicion === null ? null : composicion?.integrantes;
  const { data: leyes } = useQuery({
    queryKey: ["leyes-hemiciclo", camara, anio],
    queryFn: () => apiClient.listarVotaciones({ camara, anio, conLey: true }),
    enabled: anio !== HOY,
  });
  const { data: otras } = useQuery({
    queryKey: ["expedientes-hemiciclo", camara, anio],
    queryFn: () => apiClient.listarVotaciones({ camara, anio, conLey: false }),
    enabled: anio !== HOY,
  });
  const { data: votacion } = useQuery({
    queryKey: ["votacion", camara, actaId],
    queryFn: () => apiClient.obtenerVotacion(camara, actaId!),
    enabled: !!actaId,
  });

  const vista = useMemo(() => (integrantes ? armarVistaPorPartido(integrantes, COLOR_OTROS) : null), [integrantes]);
  const bloques = useMemo(() => {
    const texto = sinTildes(busqueda.trim());
    const encontrados = (integrantes ?? [])
      .map((l) => ({
        id: l.id,
        nombre: nombreLegible(l.nombreCompleto),
        provincia: l.distrito ? nombreDistrito(l.distrito) : "Provincia sin datos",
        bloque: tituloDesdeMayusculas(l.bloqueActual ?? "Sin bloque"),
      }))
      .filter((l) => sinTildes(`${l.nombre} ${l.provincia} ${l.bloque}`).includes(texto));
    return agruparPor(encontrados, (l) => l.bloque).sort((a, b) => b[1].length - a[1].length);
  }, [integrantes, busqueda]);
  const buscando = busqueda.trim().length > 2;

  const filaVotacion = (v: VotacionResumen) => (
    <Pressable key={v.id} onPress={() => setActaId(v.actaIdOrigen)} accessibilityRole="button">
      <Tarjeta style={{ padding: espaciado.md, marginBottom: espaciado.sm }}>
        <Text style={ficha.secundario}>{fechaSinHora(v.fecha)}</Text>
        <Text style={ficha.fuerte} numberOfLines={3}>
          {v.titulo}
        </Text>
      </Tarjeta>
    </Pressable>
  );

  return (
    <Pagina>
      <View style={{ gap: espaciado.md, marginBottom: espaciado.lg }}>
        <Text style={ficha.secundario}>
          Cada punto es una banca. Elegí un año para ver cómo estaba formada la cámara, y una votación para ver cómo
          votó cada uno.
        </Text>
        <Chips
          opciones={CAMARAS}
          elegidos={[camara]}
          onElegir={(c) => {
            setCamara(c);
            setAnio(HOY);
            setActaId(null);
          }}
        />
        <Chips
          deslizable
          opciones={anios}
          elegidos={[anio]}
          onElegir={(a) => {
            setAnio(a);
            setActaId(null);
          }}
        />
      </View>

      {actaId ? (
        <>
          <Enlace texto={`← Votaciones de ${anio}`} onPress={() => setActaId(null)} />
          {votacion ? <VotacionInfo votacion={votacion} onLegislador={irALegislador} /> : <Cargando />}
        </>
      ) : integrantes === null ? (
        <Text style={ficha.texto}>
          No tenemos votaciones de {NOMBRE[camara]} de {anio}. Sin ellas no podemos mostrar cómo estaba formada la
          cámara.
          {camara === "DIPUTADOS" && " De Diputados solo conseguimos las de 2019 y 2020."}
        </Text>
      ) : !vista ? (
        <Cargando />
      ) : (
        <>
          {composicion && anio !== HOY && (
            <>
              <Text style={[ficha.secundario, { marginBottom: espaciado.md }]}>
                {composicion.votaciones} {composicion.votaciones === 1 ? "votación" : "votaciones"} en {anio}. Las
                bancas son las del {new Date(composicion.fecha).toLocaleDateString("es-AR", { timeZone: "UTC" })}, la
                última con la nómina completa.
              </Text>
              <TarjetasVotos conteo={composicion.conteo} anual />
            </>
          )}
          <Tarjeta>
            <Hemiciclo asientos={vista.asientos} leyenda={vista.leyenda} />
          </Tarjeta>
          {anio !== HOY && (
            <>
              <Subtitulo>Votaciones de {anio}</Subtitulo>
              {(!leyes || !otras) && <Cargando />}
              {!!leyes?.length && (
                <Desplegable titulo="Leyes" detalle={String(leyes.length)}>
                  {leyes.map(filaVotacion)}
                </Desplegable>
              )}
              {!!otras?.length && (
                <Desplegable titulo="Otras votaciones" detalle={String(otras.length)}>
                  {otras.map(filaVotacion)}
                </Desplegable>
              )}
            </>
          )}
          <Subtitulo>{anio === HOY ? "Quiénes la integran hoy" : `Quiénes la integraban en ${anio}`}</Subtitulo>
          <TextInput
            style={ficha.input}
            placeholder="Nombre, bloque o provincia"
            placeholderTextColor={colors.textoSecundario}
            accessibilityLabel="Buscar por nombre, bloque o provincia"
            value={busqueda}
            onChangeText={setBusqueda}
          />
          {bloques.length === 0 && <Text style={[ficha.texto, { marginTop: espaciado.md }]}>Nadie coincide.</Text>}
          {bloques.map(([bloque, personas]) => (
            <Desplegable
              key={`${camara}-${anio}-${bloque}-${buscando}`}
              titulo={bloque}
              detalle={String(personas.length)}
              inicial={buscando}
            >
              {personas.map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => irALegislador(p.id)}
                  accessibilityRole="button"
                  style={{ minHeight: 44, justifyContent: "center" }}
                >
                  <Text style={[ficha.texto, { color: colors.primario }]}>{p.nombre}</Text>
                  <Text style={ficha.secundario}>{p.provincia}</Text>
                </Pressable>
              ))}
            </Desplegable>
          ))}
          <Text style={[ficha.secundario, { marginTop: espaciado.lg }]}>
            Fuentes: datos abiertos de la Cámara de Diputados y sitio oficial del Senado.
          </Text>
        </>
      )}
    </Pagina>
  );
}

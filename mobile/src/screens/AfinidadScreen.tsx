import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  AVISO_ESTADISTICAS,
  AVISO_TEST_RETOMADO,
  AVISO_TEST_SIN_PREGUNTAS,
  mensajeErrorTest,
  preguntaInicial,
  type IniciarTestResult,
  type ResultadoTestAfinidad,
} from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Boton } from "../components/Boton";
import { ChipPartido } from "../components/Ficha";
import { Tarjeta } from "../components/Tarjeta";
import { useAuth } from "../features/auth/AuthContext";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado, fuenteTitulos } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Afinidad">;
type Fase = "cargando" | "en-progreso" | "finalizando" | "resultados" | "error";

export function AfinidadScreen({ route, navigation }: Props) {
  const pedida = route.params?.eleccionId;
  const { data: elecciones } = useQuery({
    queryKey: ["elecciones"],
    queryFn: () => apiClient.listarElecciones(),
    enabled: !pedida,
  });
  const [ultima] = (elecciones ?? [])
    .filter((e) => e.conPropuestas && e.tipo === "PRESIDENCIAL")
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  const eleccionId = pedida ?? ultima?.id;
  const { status, reintentar } = useAuth();
  const [fase, setFase] = useState<Fase>("cargando");
  const [test, setTest] = useState<IniciarTestResult | null>(null);
  const [indice, setIndice] = useState(0);
  const [retomadoEn, setRetomadoEn] = useState<number | null>(null);
  const [opcionElegida, setOpcionElegida] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoTestAfinidad | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "listo" || !eleccionId) return;
    apiClient
      .iniciarTestAfinidad({ eleccionId })
      .then((r) => {
        const inicio = preguntaInicial(r);
        setTest(r);
        setIndice(inicio);
        setRetomadoEn(inicio > 0 ? inicio : null);
        setError(r.preguntas.length > 0 ? null : AVISO_TEST_SIN_PREGUNTAS);
        setFase(r.preguntas.length > 0 ? "en-progreso" : "error");
      })
      .catch((e) => {
        setError(mensajeErrorTest(e));
        setFase("error");
      });
  }, [eleccionId, status]);

  async function onSiguiente() {
    if (!test || !opcionElegida) return;
    const pregunta = test.preguntas[indice];
    setError(null);
    try {
      await apiClient.responderPregunta({ testId: test.testId, preguntaId: pregunta.id, opcionId: opcionElegida });
    } catch {
      setError("No pudimos guardar tu respuesta, intentá de nuevo.");
      return;
    }
    setOpcionElegida(null);
    if (indice + 1 < test.preguntas.length) {
      setIndice(indice + 1);
    } else {
      setFase("finalizando");
      try {
        const res = await apiClient.finalizarTestAfinidad(test.testId);
        setResultado(res);
        setFase("resultados");
      } catch {
        setError("No pudimos calcular tu resultado.");
        setFase("error");
      }
    }
  }

  if (status !== "listo" && status !== "cargando") {
    const aviso = {
      anonimo: { texto: "Ingresá con tu cuenta para hacer el test y guardar tu resultado.", boton: "Ingresar" },
      "sin-verificar": { texto: "Confirmá tu email para hacer el test.", boton: "Confirmar email" },
      "sin-perfil": { texto: "Completá tu perfil para hacer el test.", boton: "Completar perfil" },
      "sin-conexion": { texto: "No pudimos cargar tu perfil. Revisá tu conexión.", boton: "Reintentar" },
    }[status];
    const accion = {
      anonimo: () => navigation.navigate("Login"),
      "sin-verificar": () => navigation.navigate("VerificarEmail"),
      "sin-perfil": () => navigation.navigate("CompletarPerfil"),
      "sin-conexion": reintentar,
    }[status];
    return (
      <View style={[estilos.centrado, { padding: espaciado.xl, gap: espaciado.lg }]}>
        <Text style={{ textAlign: "center", color: colors.texto }}>{aviso.texto}</Text>
        <Boton titulo={aviso.boton} onPress={accion} />
      </View>
    );
  }

  if (elecciones && !eleccionId) {
    return (
      <View style={estilos.centrado}>
        <Text>Todavía no hay un test disponible.</Text>
      </View>
    );
  }

  if (fase === "cargando" || fase === "finalizando") {
    return (
      <View style={estilos.centrado}>
        <Text>{fase === "cargando" ? "Preparando el test de afinidad…" : "Calculando tu afinidad…"}</Text>
      </View>
    );
  }

  if (fase === "error") {
    return (
      <View style={estilos.centrado}>
        <Text style={{ color: colors.error }}>{error}</Text>
      </View>
    );
  }

  if (fase === "resultados" && resultado) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.fondo }} contentContainerStyle={{ padding: espaciado.lg }}>
        <Text style={estilos.titulo}>Resultados de tu test de afinidad</Text>
        <Text style={[estilos.secundario, { marginBottom: espaciado.md }]}>
          Podés coincidir con uno en educación y con otro en economía: por eso el resultado va tema por tema. Los que
          tienen ★ son los que elegiste como prioritarios en tu perfil.
        </Text>
        {resultado.porTema.map((tema) => (
          <Tarjeta key={tema.temaId} style={{ marginBottom: espaciado.md }}>
            <Text style={estilos.nombreTema}>
              {tema.temaNombre}
              {tema.esPrioritario ? " ★" : ""}
            </Text>
            {tema.ranking.map((entrada) => (
              <View key={entrada.candidato.partido.id} style={{ marginTop: espaciado.sm }}>
                <View style={estilos.filaPartidoTema}>
                  <ChipPartido partido={entrada.candidato.partido} />
                  <Text style={estilos.secundario} numberOfLines={1}>
                    {entrada.candidato.nombre} {entrada.candidato.apellido}
                  </Text>
                  <Text style={estilos.porcentajeTema}>{entrada.porcentaje.toFixed(0)}%</Text>
                </View>
                <View style={estilos.barraFondo}>
                  <View style={[estilos.barraRelleno, { width: `${entrada.porcentaje}%` }]} />
                </View>
              </View>
            ))}
          </Tarjeta>
        ))}
      </ScrollView>
    );
  }

  if (!test) return null;
  const pregunta = test.preguntas[indice];

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo, padding: espaciado.xl, justifyContent: "center" }}>
      <Text style={estilos.secundario}>
        Pregunta {indice + 1} de {test.preguntas.length}
      </Text>
      {indice === retomadoEn && <Text style={estilos.secundario}>{AVISO_TEST_RETOMADO}</Text>}
      <View style={[estilos.barraFondo, { backgroundColor: colors.borde, marginTop: espaciado.sm }]}>
        <View style={[estilos.barraRelleno, { width: `${((indice + 1) / test.preguntas.length) * 100}%` }]} />
      </View>
      <Text style={estilos.pregunta}>{pregunta.texto}</Text>
      {indice === 0 && <Text style={estilos.secundario}>{AVISO_ESTADISTICAS}</Text>}
      <View style={{ gap: espaciado.sm, marginVertical: espaciado.lg }}>
        {pregunta.opciones.map((o) => (
          <TouchableOpacity
            key={o.id}
            onPress={() => setOpcionElegida(o.id)}
            style={[estilos.opcion, opcionElegida === o.id && estilos.opcionActiva]}
          >
            <Text>{o.texto}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {error && <Text style={{ color: colors.error, marginBottom: espaciado.sm }}>{error}</Text>}
      <Boton
        titulo={indice + 1 < test.preguntas.length ? "Siguiente" : "Finalizar test"}
        onPress={onSiguiente}
        disabled={!opcionElegida}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  centrado: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.fondo },
  titulo: {
    fontSize: 20,
    fontFamily: fuenteTitulos,
    fontWeight: "700",
    marginBottom: espaciado.lg,
    color: colors.marino,
  },
  secundario: { color: colors.textoSecundario },
  pregunta: { fontSize: 18, fontWeight: "700", marginTop: espaciado.sm, color: colors.texto },
  opcion: {
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    padding: espaciado.md,
    backgroundColor: colors.superficie,
  },
  opcionActiva: { borderColor: colors.primario, backgroundColor: colors.primarioSuave },
  nombreTema: { fontSize: 16, fontWeight: "800", color: colors.texto },
  filaPartidoTema: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  porcentajeTema: { marginLeft: "auto", fontSize: 14, fontWeight: "800", color: colors.texto },
  barraFondo: { height: 6, backgroundColor: colors.fondo, borderRadius: 999, overflow: "hidden", marginTop: 2 },
  barraRelleno: { height: "100%", backgroundColor: colors.primario },
});

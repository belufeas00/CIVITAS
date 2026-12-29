import { TIPOS_RECLAMO, type ReclamoInput, type TipoReclamo } from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Boton } from "../components/Boton";
import { Cargando, Chips, estilos as ficha, Pagina, Subtitulo } from "../components/Ficha";
import { Tarjeta } from "../components/Tarjeta";
import { useAuth } from "../features/auth/AuthContext";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

const VACIO: ReclamoInput = { tipo: "QUEJA", asunto: "", mensaje: "" };
const TIPOS = Object.entries(TIPOS_RECLAMO).map(([valor, label]) => ({ valor: valor as TipoReclamo, label }));

function Formulario() {
  const queryClient = useQueryClient();
  const [datos, setDatos] = useState(VACIO);
  const enviar = useMutation({
    mutationFn: () => apiClient.enviarReclamo(datos),
    onSuccess: () => {
      setDatos(VACIO);
      queryClient.invalidateQueries({ queryKey: ["mis-reclamos"] });
      queryClient.invalidateQueries({ queryKey: ["notificaciones-no-leidas"] });
    },
  });
  const incompleto = datos.asunto.trim().length < 3 || datos.mensaje.trim().length < 10;

  return (
    <Tarjeta style={{ gap: espaciado.sm }}>
      <Text style={ficha.fuerte}>¿Qué querés hacer?</Text>
      <Chips opciones={TIPOS} elegidos={[datos.tipo]} onElegir={(tipo) => setDatos({ ...datos, tipo })} />
      <Text style={ficha.fuerte}>Asunto</Text>
      <TextInput
        style={ficha.input}
        accessibilityLabel="Asunto"
        maxLength={120}
        value={datos.asunto}
        onChangeText={(asunto) => setDatos({ ...datos, asunto })}
      />
      <Text style={ficha.fuerte}>Mensaje</Text>
      <TextInput
        style={[ficha.input, estilos.mensaje]}
        accessibilityLabel="Mensaje"
        placeholder="Si es un dato equivocado, contanos en qué pantalla está y cuál es el correcto."
        placeholderTextColor={colors.textoSecundario}
        multiline
        maxLength={2000}
        value={datos.mensaje}
        onChangeText={(mensaje) => setDatos({ ...datos, mensaje })}
      />
      {incompleto && <Text style={ficha.secundario}>El asunto necesita al menos 3 letras y el mensaje, 10.</Text>}
      {enviar.error && <Text style={{ color: colors.error }}>{enviar.error.message}</Text>}
      {enviar.isSuccess && (
        <Text style={{ color: colors.ok }}>Recibimos tu mensaje. Te avisamos cuando tenga respuesta.</Text>
      )}
      <Boton titulo="Enviar" onPress={() => enviar.mutate()} disabled={incompleto} cargando={enviar.isPending} />
    </Tarjeta>
  );
}

function MisMensajes() {
  const { data: mensajes } = useQuery({ queryKey: ["mis-reclamos"], queryFn: () => apiClient.listarMisReclamos() });
  if (!mensajes?.length) return null;
  return (
    <>
      <Subtitulo>Tus mensajes</Subtitulo>
      {mensajes.map((m) => (
        <Tarjeta key={m.id}>
          <Text style={ficha.secundario}>
            {TIPOS_RECLAMO[m.tipo]} · {new Date(m.creadoEn).toLocaleDateString("es-AR")} ·{" "}
            {m.respuesta ? "Respondido" : "Sin responder"}
          </Text>
          <Text style={ficha.fuerte}>{m.asunto}</Text>
          <Text style={ficha.texto}>{m.mensaje}</Text>
          {m.respuesta && (
            <View style={estilos.respuesta}>
              <Text style={ficha.texto}>{m.respuesta}</Text>
            </View>
          )}
        </Tarjeta>
      ))}
    </>
  );
}

type Props = NativeStackScreenProps<RootStackParamList, "Reclamos">;

export function ReclamosScreen({ navigation }: Props) {
  const { status } = useAuth();
  if (status === "cargando") return <Cargando />;
  return (
    <Pagina>
      <Text style={[ficha.secundario, { marginBottom: espaciado.md }]}>
        Contanos qué no funciona, qué dato está mal o qué te gustaría cambiar. Lo lee el equipo de CIVITAS y te responde
        acá.
      </Text>
      {status === "listo" ? (
        <>
          <Formulario />
          <MisMensajes />
        </>
      ) : (
        <View style={{ gap: espaciado.md }}>
          <Text style={ficha.texto}>Para escribirnos y recibir la respuesta necesitás una cuenta.</Text>
          <Boton
            titulo={status === "sin-perfil" ? "Completar perfil" : "Ingresar"}
            onPress={() => navigation.navigate(status === "sin-perfil" ? "CompletarPerfil" : "Login")}
          />
        </View>
      )}
    </Pagina>
  );
}

const estilos = StyleSheet.create({
  mensaje: { minHeight: 120, paddingVertical: espaciado.md, textAlignVertical: "top" },
  respuesta: {
    marginTop: espaciado.sm,
    padding: espaciado.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.primario,
    backgroundColor: colors.primarioSuave,
  },
});

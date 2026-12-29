import { codigoErrorAuth, mensajeErrorAuth, normalizarEmail } from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { sendPasswordResetEmail } from "firebase/auth";
import { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";
import { Boton } from "../components/Boton";
import { PantallaCuenta } from "../components/Fondos";
import { auth } from "../lib/firebase";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado, fuenteTitulos } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Recuperar">;

export function RecuperarScreen({ route }: Props) {
  const [email, setEmail] = useState(route.params?.email ?? "");
  const [enviadoA, setEnviadoA] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function onEnviar() {
    const destino = normalizarEmail(email);
    setError(null);
    setEnviadoA(null);
    setCargando(true);
    try {
      await sendPasswordResetEmail(auth!, destino);
      setEnviadoA(destino);
    } catch (err) {
      if (codigoErrorAuth(err) === "auth/user-not-found") setEnviadoA(destino);
      else setError(mensajeErrorAuth(err, "No pudimos mandar el email. Volvé a intentar en unos minutos."));
    } finally {
      setCargando(false);
    }
  }

  return (
    <PantallaCuenta>
      <Text style={estilos.titulo}>Me olvidé la contraseña</Text>
      <Text style={estilos.texto}>
        Escribí el email de tu cuenta y te mandamos un enlace para elegir una contraseña nueva.
      </Text>
      <TextInput
        style={estilos.input}
        placeholder="Email"
        accessibilityLabel="Email"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      {error && (
        <Text style={estilos.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      {enviadoA && (
        <Text style={estilos.ok} accessibilityLiveRegion="polite">
          Si hay una cuenta con {enviadoA}, en unos minutos te llega el enlace. Si no lo ves, revisá el correo no
          deseado.
        </Text>
      )}
      <Boton
        titulo={enviadoA ? "Mandar otro email" : "Mandar el enlace"}
        onPress={onEnviar}
        cargando={cargando}
        disabled={!auth || !email.trim()}
      />
    </PantallaCuenta>
  );
}

const estilos = StyleSheet.create({
  titulo: {
    fontSize: 22,
    fontFamily: fuenteTitulos,
    fontWeight: "700",
    marginBottom: espaciado.sm,
    color: colors.marino,
  },
  texto: { fontSize: 15, lineHeight: 21, color: colors.texto, marginBottom: espaciado.md },
  input: {
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    padding: espaciado.md,
    marginBottom: espaciado.md,
    backgroundColor: colors.superficie,
  },
  error: { color: colors.error, marginBottom: espaciado.sm },
  ok: { color: colors.ok, marginBottom: espaciado.sm },
});

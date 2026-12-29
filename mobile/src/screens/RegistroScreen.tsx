import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { codigoErrorAuth, mensajeErrorAuth, normalizarEmail, problemaRegistro, requisitosClave } from "@civitas/shared";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Boton } from "../components/Boton";
import { CampoClave } from "../components/CampoClave";
import { PantallaCuenta } from "../components/Fondos";
import { auth } from "../lib/firebase";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado, fuenteTitulos } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Registro">;

export function RegistroScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [yaExiste, setYaExiste] = useState(false);
  const [cargando, setCargando] = useState(false);

  if (!auth) {
    return (
      <PantallaCuenta>
        <Text style={estilos.titulo}>Falta configurar Firebase</Text>
        <Text style={estilos.secundario}>Completá EXPO_PUBLIC_FIREBASE_* en mobile/.env para poder registrarte.</Text>
      </PantallaCuenta>
    );
  }

  async function onCrear() {
    const problema = problemaRegistro(email, password, repetida);
    setError(problema);
    setYaExiste(false);
    if (problema) return;
    setCargando(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth!, normalizarEmail(email), password);
      await sendEmailVerification(user).catch(() => {});
    } catch (err) {
      setYaExiste(codigoErrorAuth(err) === "auth/email-already-in-use");
      setError(mensajeErrorAuth(err, "No pudimos crear la cuenta. Volvé a intentar en unos minutos."));
    } finally {
      setCargando(false);
    }
  }

  return (
    <PantallaCuenta>
      <Text style={estilos.titulo}>Crear cuenta</Text>
      <TextInput
        style={estilos.input}
        placeholder="Email"
        accessibilityLabel="Email"
        autoComplete="email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <CampoClave etiqueta="Contraseña" valor={password} alCambiar={setPassword} nueva />
      <View style={estilos.requisitos}>
        {requisitosClave(password, email).map((r) => (
          <Text key={r.texto} style={[estilos.requisito, r.cumple && { color: colors.ok }]}>
            {r.cumple ? "✓" : "○"} {r.texto}
          </Text>
        ))}
      </View>
      <CampoClave etiqueta="Repetí la contraseña" valor={repetida} alCambiar={setRepetida} nueva />
      {error && (
        <Text style={estilos.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      {yaExiste && (
        <TouchableOpacity onPress={() => navigation.navigate("Recuperar", { email })} style={estilos.enlace}>
          <Text style={{ color: colors.primario }}>Recuperar mi contraseña</Text>
        </TouchableOpacity>
      )}
      <Boton titulo="Crear cuenta" onPress={onCrear} cargando={cargando} />
    </PantallaCuenta>
  );
}

const estilos = StyleSheet.create({
  titulo: {
    fontSize: 22,
    fontFamily: fuenteTitulos,
    fontWeight: "700",
    marginBottom: espaciado.lg,
    color: colors.marino,
  },
  secundario: { color: colors.textoSecundario },
  input: {
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    padding: espaciado.md,
    marginBottom: espaciado.md,
    backgroundColor: colors.superficie,
  },
  requisitos: { gap: 2, marginBottom: espaciado.md },
  requisito: { fontSize: 13, lineHeight: 18, color: colors.textoSecundario },
  enlace: { minHeight: 44, justifyContent: "center" },
  error: { color: colors.error, marginBottom: espaciado.sm },
});

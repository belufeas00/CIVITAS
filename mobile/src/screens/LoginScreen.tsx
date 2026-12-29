import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { mensajeErrorAuth, normalizarEmail } from "@civitas/shared";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";
import { Boton } from "../components/Boton";
import { CampoClave } from "../components/CampoClave";
import { PantallaCuenta } from "../components/Fondos";
import { auth } from "../lib/firebase";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado, fuenteTitulos } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  if (!auth) {
    return (
      <PantallaCuenta>
        <Text style={estilos.titulo}>Falta configurar Firebase</Text>
        <Text style={estilos.secundario}>
          Cargá las variables EXPO_PUBLIC_FIREBASE_* en mobile/.env para poder iniciar sesión. Mientras tanto podés
          seguir navegando elecciones, candidatos y el comparador.
        </Text>
      </PantallaCuenta>
    );
  }

  async function onIngresar() {
    setError(null);
    setCargando(true);
    try {
      await signInWithEmailAndPassword(auth!, normalizarEmail(email), password);
      if (navigation.canGoBack()) navigation.goBack();
      else navigation.replace("Elecciones");
    } catch (err) {
      setError(mensajeErrorAuth(err, "Email o contraseña incorrectos."));
    } finally {
      setCargando(false);
    }
  }

  return (
    <PantallaCuenta>
      <Text style={estilos.titulo}>Ingresar</Text>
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
      <CampoClave etiqueta="Contraseña" valor={password} alCambiar={setPassword} />
      {error && (
        <Text style={estilos.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      <Boton titulo="Ingresar" onPress={onIngresar} cargando={cargando} />
      <TouchableOpacity
        onPress={() => navigation.navigate("Recuperar", { email })}
        style={{ minHeight: 44, justifyContent: "center", marginTop: espaciado.sm }}
      >
        <Text style={{ color: colors.primario }}>Me olvidé la contraseña</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate("Registro")} style={{ marginTop: espaciado.lg }}>
        <Text>
          ¿No tenés cuenta? <Text style={{ color: colors.primario }}>Registrate</Text>
        </Text>
      </TouchableOpacity>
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
  error: { color: colors.error, marginBottom: espaciado.sm },
});

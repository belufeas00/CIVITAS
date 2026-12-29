import { AVISO_ESTADISTICAS, LARGO_MAXIMO_NOMBRE, mensajeErrorPerfil, problemaPerfil } from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";
import { Boton } from "../components/Boton";
import { CampoProvincia } from "../components/CampoProvincia";
import { PantallaCuenta } from "../components/Fondos";
import { useAuth } from "../features/auth/AuthContext";
import { apiClient } from "../lib/apiClient";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado, fuenteTitulos } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "CompletarPerfil">;

export function CompletarPerfilScreen({ navigation }: Props) {
  const { setPerfil } = useAuth();
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [pais, setPais] = useState("Argentina");
  const [provincia, setProvincia] = useState("");
  const [anioNacimiento, setAnioNacimiento] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function onGuardar() {
    const datos = {
      nombre: nombre.trim(),
      apellido: apellido.trim() || undefined,
      pais: pais.trim(),
      anioNacimiento: Number(anioNacimiento),
      zonaGeografica: provincia,
    };
    const problema = problemaPerfil(datos);
    setError(problema);
    if (problema) return;
    setCargando(true);
    try {
      const perfil = await apiClient.completarPerfil(datos);
      setPerfil(perfil);
      navigation.popToTop();
    } catch (err) {
      setError(mensajeErrorPerfil(err, "No pudimos guardar tu perfil. Volvé a intentar en unos minutos."));
    } finally {
      setCargando(false);
    }
  }

  return (
    <PantallaCuenta>
      <Text style={estilos.titulo}>Completá tu perfil</Text>
      <TextInput
        style={estilos.input}
        placeholder="Nombre"
        maxLength={LARGO_MAXIMO_NOMBRE}
        value={nombre}
        onChangeText={setNombre}
      />
      <TextInput
        style={estilos.input}
        placeholder="Apellido (opcional)"
        maxLength={LARGO_MAXIMO_NOMBRE}
        value={apellido}
        onChangeText={setApellido}
      />
      <TextInput
        style={estilos.input}
        placeholder="País"
        maxLength={LARGO_MAXIMO_NOMBRE}
        value={pais}
        onChangeText={setPais}
      />
      <CampoProvincia valor={provincia} alCambiar={setProvincia} />
      <TextInput
        style={estilos.input}
        placeholder="Año de nacimiento, por ejemplo 1998"
        keyboardType="numeric"
        maxLength={4}
        value={anioNacimiento}
        onChangeText={setAnioNacimiento}
      />
      <Text style={estilos.aviso}>{AVISO_ESTADISTICAS}</Text>
      {error && <Text style={estilos.error}>{error}</Text>}
      <Boton titulo="Guardar y continuar" onPress={onGuardar} cargando={cargando} />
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
  input: {
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    padding: espaciado.md,
    marginBottom: espaciado.md,
    backgroundColor: colors.superficie,
  },
  aviso: { color: colors.textoSecundario, fontSize: 13, marginBottom: espaciado.md },
  error: { color: colors.error, marginBottom: espaciado.sm },
});

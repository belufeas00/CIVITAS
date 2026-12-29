import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { mensajeErrorAuth } from "@civitas/shared";
import { sendEmailVerification, signOut } from "firebase/auth";
import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Boton } from "../components/Boton";
import { PantallaCuenta } from "../components/Fondos";
import { Enlace } from "../components/Ficha";
import { useAuth } from "../features/auth/AuthContext";
import { auth } from "../lib/firebase";
import type { RootStackParamList } from "../navigation/types";
import { colors, fuenteTitulos } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "VerificarEmail">;

export function VerificarEmailScreen({ navigation }: Props) {
  const { status, reintentar } = useAuth();
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (status === "listo" || status === "anonimo") navigation.popToTop();
  }, [status, navigation]);

  async function intentar(accion: () => Promise<void>, siFalla: string) {
    setMensaje(null);
    setError(null);
    setCargando(true);
    try {
      await accion();
    } catch (err) {
      setError(mensajeErrorAuth(err, siFalla));
    } finally {
      setCargando(false);
    }
  }

  const confirmar = () =>
    intentar(async () => {
      const user = auth!.currentUser!;
      await user.reload();
      if (user.emailVerified) reintentar();
      else setError("Todavía no figura confirmado. Abrí el enlace del email y volvé a probar.");
    }, "No pudimos comprobarlo. Volvé a intentar.");

  const reenviar = () =>
    intentar(async () => {
      await sendEmailVerification(auth!.currentUser!);
      setMensaje("Listo, te mandamos otro email.");
    }, "No pudimos mandar el email. Volvé a intentar en unos minutos.");

  return (
    <PantallaCuenta>
      <Text style={estilos.titulo} accessibilityRole="header">
        Confirmá tu email
      </Text>
      <Text style={estilos.texto}>
        Te mandamos un enlace a {auth?.currentUser?.email ?? "tu email"}. Abrilo y después volvé acá. Si no lo ves,
        revisá el correo no deseado.
      </Text>
      {error && <Text style={{ color: colors.error }}>{error}</Text>}
      {mensaje && <Text style={{ color: colors.ok }}>{mensaje}</Text>}
      <Boton titulo="Ya lo confirmé" onPress={confirmar} cargando={cargando} />
      <Enlace texto="Mandar otro email" onPress={reenviar} />
      <Enlace texto="Usar otra cuenta" onPress={() => auth && void signOut(auth)} />
    </PantallaCuenta>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: 22, fontFamily: fuenteTitulos, fontWeight: "700", color: colors.marino },
  texto: { fontSize: 15, lineHeight: 22, color: colors.texto },
});

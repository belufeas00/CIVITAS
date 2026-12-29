import type { EnlaceNotificacion } from "@civitas/shared";
import type { NavigationContainerRefWithCurrent } from "@react-navigation/native";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Linking, Platform } from "react-native";
import type { RootStackParamList } from "../navigation/types";
import { apiClient } from "./apiClient";
import { URL_WEB } from "./web";

export const PUSH_DISPONIBLE = Platform.OS !== "web";

if (PUSH_DISPONIBLE) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

let tokenRegistrado: string | null = null;

export async function registrarPush(): Promise<string | null> {
  if (!PUSH_DISPONIBLE || !Device.isDevice) return null;
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "CIVITAS",
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== "granted") return null;

    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) {
      console.warn("Push deshabilitado: falta extra.eas.projectId en app.json (correr `eas init`).");
      return null;
    }
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await apiClient.registrarDispositivoPush(token, Platform.OS);
    tokenRegistrado = token;
    return token;
  } catch (error) {
    console.warn("No se pudo registrar el dispositivo para notificaciones push.", error);
    return null;
  }
}

export async function darDeBajaPush() {
  if (!tokenRegistrado) return;
  await apiClient.darDeBajaDispositivoPush(tokenRegistrado).catch(() => {});
  tokenRegistrado = null;
}

export function navegarPorEnlace(
  navigation: Pick<NavigationContainerRefWithCurrent<RootStackParamList>, "navigate">,
  enlace: EnlaceNotificacion | null | undefined,
) {
  if (!enlace) return;
  if (enlace.tipo === "votacion")
    navigation.navigate("VotacionDetalle", { camara: enlace.camara, actaId: enlace.actaId });
  else if (enlace.tipo === "propuesta") navigation.navigate("PartidoDetalle", { partidoId: enlace.partidoId });
  else if (enlace.tipo === "reclamo") {
    if (enlace.paraAdmin) void Linking.openURL(`${URL_WEB}/admin?ver=mensajes`);
    else navigation.navigate("Reclamos");
  } else if (enlace.tipo === "eleccion") navigation.navigate("EleccionDetalle", { eleccionId: enlace.eleccionId });
}

export function escucharToquesDePush(navigation: NavigationContainerRefWithCurrent<RootStackParamList>) {
  if (!PUSH_DISPONIBLE) return () => {};
  const abrirPendiente = () => {
    if (!navigation.isReady()) return;
    const respuesta = Notifications.getLastNotificationResponse();
    if (!respuesta) return;
    Notifications.clearLastNotificationResponse();
    navegarPorEnlace(navigation, respuesta.notification.request.content.data?.enlace as EnlaceNotificacion | undefined);
  };
  abrirPendiente();
  const dejarDeEsperar = navigation.addListener("ready", abrirPendiente);
  const suscripcion = Notifications.addNotificationResponseReceivedListener(abrirPendiente);
  return () => {
    dejarDeEsperar();
    suscripcion.remove();
  };
}

import { ApiError, faltaProvincia, rangoDeEdad } from "@civitas/shared";
import { createNavigationContainerRef, NavigationContainer } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useEffect, useRef } from "react";
import { AuthContextProvider, useAuth } from "./src/features/auth/AuthContext";
import { apiClient } from "./src/lib/apiClient";
import { escucharToquesDePush, registrarPush } from "./src/lib/push";
import { SECCION_DE_PANTALLA } from "./src/lib/visitas";
import { RootNavigator } from "./src/navigation/RootNavigator";
import type { RootStackParamList } from "./src/navigation/types";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (intentos, error) => !(error instanceof ApiError && error.status < 500) && intentos < 2,
      throwOnError: (_error, query) => query.state.data === undefined,
    },
  },
});
const navigationRef = createNavigationContainerRef<RootStackParamList>();

function PerfilPendiente() {
  const { status, perfil } = useAuth();
  const paso =
    status === "sin-perfil"
      ? "CompletarPerfil"
      : status === "sin-verificar"
        ? "VerificarEmail"
        : perfil && faltaProvincia(perfil)
          ? "Perfil"
          : null;
  useEffect(() => {
    if (!paso) return;
    const ir = () => navigationRef.reset({ index: 1, routes: [{ name: "Elecciones" }, { name: paso }] });
    if (navigationRef.isReady()) return ir();
    return navigationRef.addListener("ready", ir);
  }, [paso]);
  return null;
}

function Push() {
  const { status } = useAuth();
  useEffect(() => escucharToquesDePush(navigationRef), []);
  useEffect(() => {
    if (status === "listo") void registrarPush();
  }, [status]);
  return null;
}

function Visitas() {
  const { status, perfil } = useAuth();
  const ultima = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (status === "cargando") return;
    const contar = () => {
      const ruta = navigationRef.getCurrentRoute();
      if (!ruta || ruta.key === ultima.current) return;
      ultima.current = ruta.key;
      const seccion = SECCION_DE_PANTALLA[ruta.name as keyof RootStackParamList];
      const rangoEdad = perfil ? rangoDeEdad(perfil.anioNacimiento) : undefined;
      apiClient.registrarVisita({ seccion, plataforma: "APP", rangoEdad }).catch(() => {});
    };
    if (navigationRef.isReady()) contar();
    const dejar = [navigationRef.addListener("ready", contar), navigationRef.addListener("state", contar)];
    return () => dejar.forEach((d) => d());
  }, [status, perfil]);
  return null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthContextProvider>
          <NavigationContainer ref={navigationRef}>
            <RootNavigator />
            <Visitas />
            <Push />
            <PerfilPendiente />
          </NavigationContainer>
        </AuthContextProvider>
      </QueryClientProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LimiteError } from "../components/LimiteError";
import { AfinidadScreen } from "../screens/AfinidadScreen";
import { BuscarScreen } from "../screens/BuscarScreen";
import { CandidatoDetalleScreen } from "../screens/CandidatoDetalleScreen";
import { ComparadorScreen } from "../screens/ComparadorScreen";
import { CompletarPerfilScreen } from "../screens/CompletarPerfilScreen";
import { EleccionDetalleScreen } from "../screens/EleccionDetalleScreen";
import { EleccionesScreen } from "../screens/EleccionesScreen";
import { FavoritosScreen } from "../screens/FavoritosScreen";
import { GuiaScreen } from "../screens/GuiaScreen";
import { HistoriaScreen } from "../screens/HistoriaScreen";
import { LegisladorDetalleScreen } from "../screens/LegisladorDetalleScreen";
import { LegisladoresScreen } from "../screens/LegisladoresScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { ActividadDetalleScreen } from "../screens/ActividadDetalleScreen";
import { PoderLegislativoScreen } from "../screens/PoderLegislativoScreen";
import { HemicicloScreen } from "../screens/HemicicloScreen";
import { NotificacionesScreen } from "../screens/NotificacionesScreen";
import { EstadoScreen, OrganismoDetalleScreen } from "../screens/EstadoScreen";
import { AgendaScreen } from "../screens/AgendaScreen";
import { PerfilScreen } from "../screens/PerfilScreen";
import { PartidoDetalleScreen } from "../screens/PartidoDetalleScreen";
import { PartidosScreen } from "../screens/PartidosScreen";
import { RecuperarScreen } from "../screens/RecuperarScreen";
import { RegistroScreen } from "../screens/RegistroScreen";
import { PoliticosScreen } from "../screens/PoliticosScreen";
import { PersonaDetalleScreen } from "../screens/PersonaDetalleScreen";
import { FuentesScreen } from "../screens/FuentesScreen";
import { ReclamosScreen } from "../screens/ReclamosScreen";
import { TemasScreen } from "../screens/TemasScreen";
import { VerificarEmailScreen } from "../screens/VerificarEmailScreen";
import { VotacionDetalleScreen } from "../screens/VotacionDetalleScreen";
import { Cabecera } from "./Cabecera";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{ header: (props) => <Cabecera {...props} /> }}
      screenLayout={({ children }) => <LimiteError>{children}</LimiteError>}
    >
      <Stack.Screen name="Elecciones" component={EleccionesScreen} options={{ title: "CIVITAS" }} />
      <Stack.Screen name="Buscar" component={BuscarScreen} options={{ title: "Buscar" }} />
      <Stack.Screen name="Guia" component={GuiaScreen} options={{ title: "Guía" }} />
      <Stack.Screen name="Historia" component={HistoriaScreen} options={{ title: "Elecciones desde 1983" }} />
      <Stack.Screen name="EleccionDetalle" component={EleccionDetalleScreen} options={{ title: "Elección" }} />
      <Stack.Screen name="CandidatoDetalle" component={CandidatoDetalleScreen} options={{ title: "Candidato" }} />
      <Stack.Screen name="Temas" component={TemasScreen} options={{ title: "Temas" }} />
      <Stack.Screen name="Politicos" component={PoliticosScreen} options={{ title: "Políticos" }} />
      <Stack.Screen name="PersonaDetalle" component={PersonaDetalleScreen} options={{ title: "Trayectoria" }} />
      <Stack.Screen name="Fuentes" component={FuentesScreen} options={{ title: "Fuentes de datos" }} />
      <Stack.Screen name="Reclamos" component={ReclamosScreen} options={{ title: "Quejas y sugerencias" }} />
      <Stack.Screen name="Afinidad" component={AfinidadScreen} options={{ title: "Test de afinidad" }} />
      <Stack.Screen name="Comparador" component={ComparadorScreen} options={{ title: "Comparar propuestas" }} />
      <Stack.Screen name="Legisladores" component={LegisladoresScreen} options={{ title: "Legisladores" }} />
      <Stack.Screen name="LegisladorDetalle" component={LegisladorDetalleScreen} options={{ title: "Legislador" }} />
      <Stack.Screen name="VotacionDetalle" component={VotacionDetalleScreen} options={{ title: "Votación" }} />
      <Stack.Screen name="Partidos" component={PartidosScreen} options={{ title: "Partidos" }} />
      <Stack.Screen name="PartidoDetalle" component={PartidoDetalleScreen} options={{ title: "Partido" }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Ingresar" }} />
      <Stack.Screen name="Registro" component={RegistroScreen} options={{ title: "Crear cuenta" }} />
      <Stack.Screen name="Recuperar" component={RecuperarScreen} options={{ title: "Recuperar contraseña" }} />
      <Stack.Screen name="VerificarEmail" component={VerificarEmailScreen} options={{ title: "Confirmar email" }} />
      <Stack.Screen name="CompletarPerfil" component={CompletarPerfilScreen} options={{ title: "Completar perfil" }} />
      <Stack.Screen name="Favoritos" component={FavoritosScreen} options={{ title: "Mis favoritos" }} />
      <Stack.Screen name="Hemiciclo" component={HemicicloScreen} options={{ title: "Composición" }} />
      <Stack.Screen
        name="PoderLegislativo"
        component={PoderLegislativoScreen}
        options={{ title: "Leyes y proyectos" }}
      />
      <Stack.Screen name="ActividadDetalle" component={ActividadDetalleScreen} options={{ title: "Detalle" }} />
      <Stack.Screen name="Estado" component={EstadoScreen} options={{ title: "Estructura del Estado" }} />
      <Stack.Screen name="OrganismoDetalle" component={OrganismoDetalleScreen} options={{ title: "Organismo" }} />
      <Stack.Screen name="Agenda" component={AgendaScreen} options={{ title: "Agenda política" }} />
      <Stack.Screen name="Notificaciones" component={NotificacionesScreen} options={{ title: "Notificaciones" }} />
      <Stack.Screen name="Perfil" component={PerfilScreen} options={{ title: "Mi perfil" }} />
    </Stack.Navigator>
  );
}

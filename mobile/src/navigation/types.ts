import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

export type RootStackParamList = {
  Elecciones: undefined;
  EleccionDetalle: { eleccionId: string };
  CandidatoDetalle: { candidatoId: string };
  Buscar: undefined;
  Guia: { id: string };
  Historia: undefined;
  Temas: { temaId: string } | undefined;
  Afinidad: { eleccionId: string } | undefined;
  Comparador: { eleccionId: string; candidatoIds: string[] };
  Legisladores: undefined;
  LegisladorDetalle: { legisladorId: string };
  VotacionDetalle: { camara: "DIPUTADOS" | "SENADO"; actaId: string };
  Politicos: { nombre: string } | undefined;
  PersonaDetalle: { personaId: string };
  Fuentes: undefined;
  Reclamos: undefined;
  Partidos: undefined;
  PartidoDetalle: { partidoId: string; anio?: number };
  Login: undefined;
  Registro: undefined;
  Recuperar: { email: string } | undefined;
  VerificarEmail: undefined;
  CompletarPerfil: undefined;
  Favoritos: undefined;
  Perfil: undefined;
  Notificaciones: undefined;
  Estado: undefined;
  OrganismoDetalle: { organismoId: string };
  Agenda: { query: string } | undefined;
  Hemiciclo: undefined;
  PoderLegislativo: { query: string } | undefined;
  ActividadDetalle: { tipo: "LEY" | "PROYECTO"; id: string };
};

export type Navegacion = Pick<NativeStackNavigationProp<RootStackParamList>, "navigate">;

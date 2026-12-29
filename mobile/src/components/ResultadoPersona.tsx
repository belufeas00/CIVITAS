import type { PersonaEncontrada } from "@civitas/shared";
import { Pressable, Text } from "react-native";
import type { Navegacion } from "../navigation/types";
import { espaciado } from "../theme";
import { estilos as ficha } from "./Ficha";
import { Tarjeta } from "./Tarjeta";

type Props = { persona: PersonaEncontrada; navigation: Navegacion; marcarTrayectoria?: boolean };

export function ResultadoPersona({ persona: p, navigation, marcarTrayectoria }: Props) {
  const abrir = () => {
    if (p.tipo === "legislador") navigation.navigate("LegisladorDetalle", { legisladorId: p.id });
    else if (p.tipo === "candidato") navigation.navigate("CandidatoDetalle", { candidatoId: p.id });
    else if (p.tipo === "funcionario") navigation.navigate("OrganismoDetalle", { organismoId: p.id });
    else navigation.navigate("PersonaDetalle", { personaId: p.id });
  };
  return (
    <Pressable onPress={abrir} accessibilityRole="button">
      <Tarjeta style={{ padding: espaciado.md, marginBottom: espaciado.sm }}>
        <Text style={ficha.fuerte}>{p.nombre}</Text>
        <Text style={ficha.secundario}>{p.detalle}</Text>
        {marcarTrayectoria && p.conTrayectoria && (
          <Text style={[ficha.etiqueta, ficha.etiquetaSuave, { marginTop: 4 }]}>Trayectoria completa</Text>
        )}
      </Tarjeta>
    </Pressable>
  );
}

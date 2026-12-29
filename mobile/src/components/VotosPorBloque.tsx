import {
  agruparVotosPorBloque,
  nombreLegible,
  presentismo,
  tituloDesdeMayusculas,
  type VotoDeLegisladorEnActa,
  type VotoValor,
} from "@civitas/shared";
import { Pressable, Text, View } from "react-native";
import { espaciado } from "../theme";
import { Desplegable, estilos as ficha } from "./Ficha";
import { ChipVoto, COLOR_VOTO } from "./Votos";

function contar(votos: VotoDeLegisladorEnActa[]) {
  const conteo: Record<VotoValor, number> = { AFIRMATIVO: 0, NEGATIVO: 0, ABSTENCION: 0, AUSENTE: 0 };
  for (const v of votos) conteo[v.voto]++;
  return conteo;
}

function ResumenBloque({ votos }: { votos: VotoDeLegisladorEnActa[] }) {
  const conteo = contar(votos);
  const { presentes, total, porcentaje } = presentismo(conteo);
  const dato = (valor: string | number, texto: string, color?: string) => (
    <Text style={ficha.texto}>
      <Text style={[ficha.fuerte, color ? { color } : null]}>{valor}</Text> {texto}
    </Text>
  );
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: espaciado.lg }}>
      {dato(`${porcentaje}%`, `presentismo (${presentes} de ${total})`)}
      {dato(conteo.AFIRMATIVO, "a favor", COLOR_VOTO.AFIRMATIVO)}
      {dato(conteo.NEGATIVO, "en contra", COLOR_VOTO.NEGATIVO)}
      {conteo.ABSTENCION > 0 && dato(conteo.ABSTENCION, conteo.ABSTENCION === 1 ? "abstención" : "abstenciones")}
    </View>
  );
}

export function VotosPorBloque({
  votos,
  onLegislador,
}: {
  votos: VotoDeLegisladorEnActa[];
  onLegislador: (legisladorId: string) => void;
}) {
  return agruparVotosPorBloque(votos).map(([bloque, miembros]) => (
    <Desplegable key={bloque} titulo={tituloDesdeMayusculas(bloque)} debajo={<ResumenBloque votos={miembros} />}>
      {miembros.map((v) => (
        <Pressable
          key={v.legisladorId}
          onPress={() => onLegislador(v.legisladorId)}
          accessibilityRole="button"
          style={{ flexDirection: "row", alignItems: "center", gap: espaciado.sm, minHeight: 40 }}
        >
          <Text style={[ficha.texto, { flex: 1 }]}>{nombreLegible(v.nombreCompleto)}</Text>
          <ChipVoto voto={v.voto} />
        </Pressable>
      ))}
    </Desplegable>
  ));
}

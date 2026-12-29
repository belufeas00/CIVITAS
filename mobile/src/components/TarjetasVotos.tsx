import { tarjetasDeVotos, type TarjetaDeVotos, type VotoValor } from "@civitas/shared";
import { StyleSheet, Text, View } from "react-native";
import { colors, espaciado } from "../theme";
import { estilos as ficha } from "./Ficha";
import { COLOR_VOTO } from "./Votos";

const COLOR: Record<TarjetaDeVotos["clase"], string> = {
  presentismo: colors.primario,
  favor: COLOR_VOTO.AFIRMATIVO,
  contra: COLOR_VOTO.NEGATIVO,
  abstencion: COLOR_VOTO.ABSTENCION,
};

export function TarjetasVotos({ conteo, anual }: { conteo: Record<VotoValor, number>; anual?: boolean }) {
  return (
    <View style={estilos.grilla}>
      {tarjetasDeVotos(conteo, anual).map((t) => (
        <View key={t.clase} style={[estilos.tarjeta, { borderTopColor: COLOR[t.clase] }]}>
          <Text style={ficha.secundario}>{t.titulo}</Text>
          <Text style={estilos.valor}>{t.valor}</Text>
          <Text style={ficha.secundario}>{t.detalle}</Text>
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  grilla: { flexDirection: "row", flexWrap: "wrap", gap: espaciado.sm, marginBottom: espaciado.lg },
  tarjeta: {
    flexBasis: "46%",
    flexGrow: 1,
    padding: espaciado.md,
    borderWidth: 1,
    borderTopWidth: 4,
    borderColor: colors.borde,
    borderRadius: 6,
    backgroundColor: colors.superficie,
  },
  valor: { fontSize: 28, lineHeight: 35, fontWeight: "800", color: colors.texto },
});

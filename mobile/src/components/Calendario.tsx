import { correrMes, DIAS_DE_LA_SEMANA, diasDelMes, nombreDeDia, nombreDeMes } from "@civitas/shared";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, espaciado } from "../theme";
import { Enlace, estilos as ficha } from "./Ficha";
import { Tarjeta } from "./Tarjeta";

const CELDA = `${100 / 7}%` as const;

export function Calendario(props: {
  mes: string;
  hoy: string;
  dia: string | null;
  cantidades: Record<string, number>;
  alCambiarMes: (mes: string) => void;
  alElegirDia: (dia: string | null) => void;
}) {
  const { mes, hoy, dia, cantidades, alCambiarMes, alElegirDia } = props;
  const { huecos, dias } = diasDelMes(mes);
  const flecha = (texto: string, etiqueta: string, cuantos: number) => (
    <Pressable
      onPress={() => alCambiarMes(correrMes(mes, cuantos))}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      style={estilos.flecha}
    >
      <Text style={estilos.flechaTexto}>{texto}</Text>
    </Pressable>
  );

  return (
    <Tarjeta style={{ padding: espaciado.md }}>
      <View style={estilos.cabecera}>
        {flecha("←", "Mes anterior", -1)}
        <Text style={ficha.fuerte} accessibilityRole="header">
          {nombreDeMes(mes)}
        </Text>
        {flecha("→", "Mes siguiente", 1)}
      </View>
      <View style={estilos.grilla}>
        {DIAS_DE_LA_SEMANA.map((d) => (
          <Text key={d} style={estilos.semana}>
            {d}
          </Text>
        ))}
        {Array.from({ length: huecos }, (_, i) => (
          <View key={i} style={{ width: CELDA }} />
        ))}
        {dias.map((d, i) => {
          const cantidad = cantidades[d] ?? 0;
          const elegido = d === dia;
          return (
            <Pressable
              key={d}
              disabled={cantidad === 0}
              onPress={() => alElegirDia(elegido ? null : d)}
              accessibilityRole="button"
              accessibilityState={{ selected: elegido, disabled: cantidad === 0 }}
              accessibilityLabel={`${nombreDeDia(d)}: ${cantidad} ${cantidad === 1 ? "actividad" : "actividades"}`}
              style={estilos.celda}
            >
              <View
                style={[
                  estilos.dia,
                  cantidad > 0 && estilos.conActividad,
                  d === hoy && { borderColor: colors.primario },
                  elegido && { backgroundColor: colors.primario },
                ]}
              >
                <Text
                  style={[
                    estilos.numero,
                    cantidad > 0 && estilos.numeroActivo,
                    elegido && { color: colors.superficie },
                  ]}
                >
                  {i + 1}
                </Text>
                {cantidad > 0 && (
                  <Text style={[estilos.cantidad, elegido && { color: colors.superficie }]}>{cantidad}</Text>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
      <Text style={[ficha.secundario, { marginTop: espaciado.sm }]}>
        El número chico es la cantidad de actividades. Tocá un día para ver solo ese.
      </Text>
      {mes !== hoy.slice(0, 7) && <Enlace texto="Volver a este mes" onPress={() => alCambiarMes(hoy.slice(0, 7))} />}
    </Tarjeta>
  );
}

const estilos = StyleSheet.create({
  cabecera: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  flecha: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  flechaTexto: { fontSize: 20, color: colors.primario },
  grilla: { flexDirection: "row", flexWrap: "wrap" },
  semana: { width: CELDA, textAlign: "center", fontSize: 12, color: colors.textoSecundario, marginBottom: 4 },
  celda: { width: CELDA, padding: 2 },
  dia: {
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 6,
  },
  conActividad: { backgroundColor: colors.primarioSuave },
  numero: { fontSize: 15, color: colors.textoSecundario },
  numeroActivo: { fontWeight: "700", color: colors.texto },
  cantidad: { fontSize: 11, lineHeight: 13, color: colors.primario },
});

import { Platform } from "react-native";

export const colors = {
  fondo: "#f3f6fa",
  superficie: "#ffffff",
  borde: "#d5dee8",
  texto: "#16222f",
  textoSecundario: "#56657a",
  primario: "#1f5a92",
  primarioSuave: "#e4eef8",
  marino: "#12294a",
  celeste: "#75aadb",
  error: "#dc2626",
  ok: "#16a34a",
};

export const espaciado = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export const fuenteTitulos = Platform.select({ android: "serif", default: "Georgia" });

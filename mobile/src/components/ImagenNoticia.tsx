import { useState } from "react";
import { Image } from "react-native";
import { colors } from "../theme";

export function ImagenNoticia({ uri }: { uri: string }) {
  const [falla, setFalla] = useState<string | null>(null);
  if (falla === uri) return null;
  return (
    <Image
      source={{ uri }}
      onError={() => setFalla(uri)}
      accessible={false}
      resizeMode="cover"
      style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: colors.fondo }}
    />
  );
}

import { ICONOS, type NombreIcono } from "@civitas/shared";
import Svg, { Path } from "react-native-svg";
import { colors } from "../theme";

export function Icono({
  nombre,
  tamano = 22,
  color = colors.texto,
}: {
  nombre: NombreIcono;
  tamano?: number;
  color?: string;
}) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none">
      <Path d={ICONOS[nombre]} stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

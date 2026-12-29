import Svg, { Circle, Path } from "react-native-svg";

export function Bandera() {
  return (
    <Svg width={34} height={21} viewBox="0 0 48 30">
      <Path fill="#75aadb" d="M0 0h48v30H0z" />
      <Path fill="#fff" d="M0 10h48v10H0z" />
      <Path stroke="#f6b40e" strokeWidth={1} d="M24 11v8M20 15h8M21.2 12.2l5.6 5.6M26.8 12.2l-5.6 5.6" />
      <Circle cx={24} cy={15} r={2.2} fill="#f6b40e" />
    </Svg>
  );
}

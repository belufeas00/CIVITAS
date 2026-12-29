import { colorDeTextoSobre, type PartidoPolitico } from "@civitas/shared";

export function ChipPartido({ partido }: { partido: Pick<PartidoPolitico, "nombre" | "siglas" | "colorHex"> }) {
  return (
    <span
      className="chip-partido"
      style={{ backgroundColor: partido.colorHex ?? "#6b6b7b", color: colorDeTextoSobre(partido.colorHex) }}
    >
      {partido.siglas ?? partido.nombre}
    </span>
  );
}

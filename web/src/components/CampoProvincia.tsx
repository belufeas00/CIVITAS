import { PROVINCIAS_PERFIL } from "@civitas/shared";

type Props = { valor: string; alCambiar: (valor: string) => void };

export function CampoProvincia({ valor, alCambiar }: Props) {
  return (
    <label>
      Provincia
      <select value={valor} onChange={(e) => alCambiar(e.target.value)} required>
        <option value="">Elegí tu provincia</option>
        {PROVINCIAS_PERFIL.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </select>
      <small>La de tu domicilio, donde te toca votar.</small>
    </label>
  );
}

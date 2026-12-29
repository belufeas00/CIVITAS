import type { VotoValor } from "@civitas/shared";
import { COLOR_VOTO } from "../lib/hemiciclo";

const ETIQUETAS: [VotoValor, string, string][] = [
  ["AFIRMATIVO", "a favor", "a favor"],
  ["NEGATIVO", "en contra", "en contra"],
  ["ABSTENCION", "abstención", "abstenciones"],
  ["AUSENTE", "ausencia", "ausencias"],
];

export function BarraVotos({ conteo }: { conteo: Record<VotoValor, number> }) {
  const presentes = ETIQUETAS.filter(([v]) => conteo[v] > 0);
  if (presentes.length === 0) return null;
  return (
    <div className="barra-votos">
      <div className="barra-votos__barra" aria-hidden="true">
        {presentes.map(([v]) => (
          <span key={v} style={{ flexGrow: conteo[v], backgroundColor: COLOR_VOTO[v] }} />
        ))}
      </div>
      <ul>
        {presentes.map(([v, singular, plural]) => (
          <li key={v}>
            <span className="formulas__color" style={{ backgroundColor: COLOR_VOTO[v] }} />
            <strong>{conteo[v]}</strong> {conteo[v] === 1 ? singular : plural}
          </li>
        ))}
      </ul>
    </div>
  );
}

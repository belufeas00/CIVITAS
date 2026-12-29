import { useState } from "react";
import type { AsientoHemiciclo, GrupoLeyendaHemiciclo } from "@civitas/shared";
import { cajaHemiciclo, calcularAsientos, RADIO_PUNTO } from "../lib/hemiciclo";

export type { AsientoHemiciclo, GrupoLeyendaHemiciclo };

interface Props {
  asientos: AsientoHemiciclo[];
  leyenda: GrupoLeyendaHemiciclo[];
}

export function Hemiciclo({ asientos, leyenda }: Props) {
  const [activo, setActivo] = useState<AsientoHemiciclo | null>(null);
  const posiciones = calcularAsientos(asientos.length);

  const { minX, minY, ancho, alto } = cajaHemiciclo(posiciones);

  return (
    <div className="hemiciclo">
      <svg
        viewBox={`${minX} ${minY} ${ancho} ${alto}`}
        role="img"
        aria-label={`Hemiciclo de ${asientos.length} bancas`}
        className="hemiciclo__svg"
      >
        {posiciones.map((pos, i) => {
          const asiento = asientos[i];
          return (
            <circle
              key={asiento.id}
              cx={pos.x}
              cy={pos.y}
              r={RADIO_PUNTO}
              fill={asiento.color}
              stroke="var(--color-superficie)"
              strokeWidth={2}
              tabIndex={0}
              className="hemiciclo__punto"
              onMouseEnter={() => setActivo(asiento)}
              onMouseLeave={() => setActivo(null)}
              onFocus={() => setActivo(asiento)}
              onBlur={() => setActivo(null)}
            >
              <title>{asiento.tooltip}</title>
            </circle>
          );
        })}
      </svg>

      <div className="hemiciclo__estado" aria-live="polite">
        {activo ? activo.tooltip : `${asientos.length} bancas`}
      </div>

      <ul className="hemiciclo__leyenda">
        {leyenda.map((g) => (
          <li key={g.etiqueta}>
            <span className="hemiciclo__leyenda-punto" style={{ background: g.color }} />
            <span>
              {g.cantidad} {g.etiqueta}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

import {
  nombreLegible,
  presentismo,
  tituloDesdeMayusculas,
  type VotoDeLegisladorEnActa,
  type VotoValor,
} from "@civitas/shared";
import { Link } from "react-router-dom";
import { agruparVotosPorBloque, CLASE_VOTO, ETIQUETA_VOTO } from "../lib/hemiciclo";

function contar(votos: VotoDeLegisladorEnActa[]) {
  const conteo: Record<VotoValor, number> = { AFIRMATIVO: 0, NEGATIVO: 0, ABSTENCION: 0, AUSENTE: 0 };
  for (const v of votos) conteo[v.voto]++;
  return conteo;
}

function ResumenBloque({ bloque, votos }: { bloque: string; votos: VotoDeLegisladorEnActa[] }) {
  const conteo = contar(votos);
  const { presentes, total, porcentaje } = presentismo(conteo);
  return (
    <summary>
      <strong className="bloque-votos__nombre">{tituloDesdeMayusculas(bloque)}</strong>
      <span className="bloque-votos__datos">
        <span>
          <b>{porcentaje}%</b> presentismo ({presentes} de {total})
        </span>
        <span className="bloque-votos__favor">
          <b>{conteo.AFIRMATIVO}</b> a favor
        </span>
        <span className="bloque-votos__contra">
          <b>{conteo.NEGATIVO}</b> en contra
        </span>
        {conteo.ABSTENCION > 0 && (
          <span>
            <b>{conteo.ABSTENCION}</b> {conteo.ABSTENCION === 1 ? "abstención" : "abstenciones"}
          </span>
        )}
      </span>
    </summary>
  );
}

export function VotosPorBloque({ votos }: { votos: VotoDeLegisladorEnActa[] }) {
  return (
    <div className="votos-por-bloque">
      {agruparVotosPorBloque(votos).map(([bloque, miembros]) => (
        <details key={bloque} className="bloque-votos">
          <ResumenBloque bloque={bloque} votos={miembros} />
          <ul className="lista-votos">
            {miembros.map((v) => (
              <li key={v.legisladorId}>
                <Link to={`/legislatura/legisladores/${v.legisladorId}`}>{nombreLegible(v.nombreCompleto)}</Link>
                <span className={CLASE_VOTO[v.voto]}>{ETIQUETA_VOTO[v.voto]}</span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

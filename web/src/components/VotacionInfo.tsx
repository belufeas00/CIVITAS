import { fechaSinHora, type VotacionDetalle } from "@civitas/shared";
import { armarVistaPorVoto } from "../lib/hemiciclo";
import { DeQueTrata } from "./DeQueTrata";
import { H1 } from "./H1";
import { Hemiciclo } from "./Hemiciclo";
import { TarjetasVotos } from "./TarjetasVotos";
import { VotosPorBloque } from "./VotosPorBloque";

export function VotacionInfo({ votacion, dentroDe }: { votacion: VotacionDetalle; dentroDe?: "modal" | "ley" }) {
  const vista = armarVistaPorVoto(votacion.votos);

  return (
    <div>
      <header className="titulo-votacion">
        {!dentroDe && <H1>{votacion.titulo}</H1>}
        {dentroDe === "modal" && <h2>{votacion.titulo}</h2>}
        <p className="texto-secundario">
          {votacion.camara === "SENADO" ? "Senado" : "Cámara de Diputados"} · {fechaSinHora(votacion.fecha)}
          {votacion.hora && ` · ${votacion.hora}`} · Resultado: <strong>{votacion.resultado.toLowerCase()}</strong>
          {votacion.tipoMayoria && ` · Mayoría requerida: ${votacion.tipoMayoria.toLowerCase()}`}
        </p>
        <TarjetasVotos
          conteo={{
            AFIRMATIVO: votacion.votosAfirmativos,
            NEGATIVO: votacion.votosNegativos,
            ABSTENCION: votacion.abstenciones,
            AUSENTE: votacion.ausentes,
          }}
        />
      </header>

      {dentroDe !== "ley" && <DeQueTrata leyes={votacion.leyesVinculadas} />}

      {votacion.votos.length > 0 && (
        <>
          <h2>Cómo votó cada uno</h2>
          <Hemiciclo asientos={vista.asientos} leyenda={vista.leyenda} />
          <h2>Por bloque</h2>
          <p className="texto-secundario">Abrí un bloque para ver el voto de cada integrante.</p>
          <VotosPorBloque votos={votacion.votos} />
        </>
      )}
    </div>
  );
}

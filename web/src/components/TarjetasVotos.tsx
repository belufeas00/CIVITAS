import { tarjetasDeVotos, type VotoValor } from "@civitas/shared";

export function TarjetasVotos({ conteo, anual }: { conteo: Record<VotoValor, number>; anual?: boolean }) {
  const tarjetas = tarjetasDeVotos(conteo, anual);
  if (tarjetas.length === 0) return null;
  return (
    <ul className="tarjetas-votos">
      {tarjetas.map((t) => (
        <li key={t.clase} className={`tarjeta-voto tarjeta-voto--${t.clase}`}>
          <span className="tarjeta-voto__titulo">{t.titulo}</span>
          <strong>{t.valor}</strong>
          <span className="texto-secundario">{t.detalle}</span>
        </li>
      ))}
    </ul>
  );
}

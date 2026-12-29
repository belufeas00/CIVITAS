import { fechaLarga, type FechaPortada } from "@civitas/shared";

export function FechasOficiales({ fechas }: { fechas: FechaPortada[] }) {
  return (
    <ul className="guia__lista">
      {fechas.map((f) => (
        <li key={f.fecha + f.texto}>
          <a href={f.fuente.url} target="_blank" rel="noopener noreferrer">
            <span>
              <strong>{f.texto}</strong>
              <small>{fechaLarga(f.fecha)}</small>
            </span>
            <span className="guia__fuente">Ver fuente ↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

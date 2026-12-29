import type { PersonaEncontrada } from "@civitas/shared";
import { Link } from "react-router-dom";

const FICHA: Record<PersonaEncontrada["tipo"], string> = {
  legislador: "/legislatura/legisladores",
  candidato: "/candidatos",
  persona: "/politicos",
  funcionario: "/estado/organismos",
};

export function ResultadoPersona({
  persona: p,
  marcarTrayectoria,
}: {
  persona: PersonaEncontrada;
  marcarTrayectoria: boolean;
}) {
  return (
    <Link to={`${FICHA[p.tipo]}/${p.id}`} className="fila-voto">
      <span className="fila-voto__contenido">
        <strong>{p.nombre}</strong>
        <span className="texto-secundario">{p.detalle}</span>
        {marcarTrayectoria && p.conTrayectoria && (
          <span className="linea-meta">
            <span className="badge-actividad">Trayectoria completa</span>
          </span>
        )}
      </span>
    </Link>
  );
}

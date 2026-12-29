import { Link } from "react-router-dom";

export interface ItemColumnaBloque {
  id: string;
  nombre: string;
  subtitulo: string;
}

export function ColumnasPorBloque({
  grupos,
  abiertas,
}: {
  grupos: [string, ItemColumnaBloque[]][];
  abiertas: boolean;
}) {
  return (
    <div className="columnas-bloque">
      {grupos.map(([bloque, items]) => (
        <details key={`${bloque}-${abiertas}`} className="columna-bloque" open={abiertas}>
          <summary>
            {bloque} <span className="texto-secundario">{items.length}</span>
          </summary>
          <ul className="columna-bloque__lista">
            {items.map((item) => (
              <li key={item.id}>
                <Link to={`/legislatura/legisladores/${item.id}`} className="fila-voto fila-voto--compacta">
                  <span className="fila-voto__contenido">
                    <span>{item.nombre}</span>
                    <span className="texto-secundario">{item.subtitulo}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

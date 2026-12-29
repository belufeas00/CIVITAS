import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export interface Pestana {
  id: string;
  titulo: string;
  cantidad?: number;
  contenido: ReactNode;
}

export function Pestanas({ pestanas, inicial }: { pestanas: Pestana[]; inicial?: string }) {
  const [elegida, setElegida] = useState(inicial);
  const base = useId();
  const actual = pestanas.find((p) => p.id === elegida) ?? pestanas[0];
  if (!actual) return null;

  function alTeclear(e: KeyboardEvent<HTMLDivElement>) {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    const siguiente = pestanas[(pestanas.indexOf(actual) + paso + pestanas.length) % pestanas.length];
    setElegida(siguiente.id);
    document.getElementById(`${base}-${siguiente.id}`)?.focus();
  }

  return (
    <>
      <div className="pestanas" role="tablist" onKeyDown={alTeclear}>
        {pestanas.map((p) => (
          <button
            key={p.id}
            id={`${base}-${p.id}`}
            type="button"
            role="tab"
            aria-selected={p === actual}
            aria-controls={`${base}-panel`}
            tabIndex={p === actual ? 0 : -1}
            onClick={() => setElegida(p.id)}
          >
            {p.titulo}
            {p.cantidad !== undefined && <span> {p.cantidad.toLocaleString("es-AR")}</span>}
          </button>
        ))}
      </div>
      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-${actual.id}`} key={actual.id}>
        {actual.contenido}
      </div>
    </>
  );
}

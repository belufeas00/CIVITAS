import type { Eleccion, Sugerencia } from "@civitas/shared";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { rutaDe } from "../lib/portada";
import { Icono } from "./Icono";

const CLAVE = "civitas-sugerencia";
const ESPERA_MS = 6000;

type Guardado = { dia: string; indice: number };

function leer(): Guardado | null {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? "null") as Guardado | null;
  } catch {
    return null;
  }
}

export function AvisoSugerencia({ sugerencias, elecciones }: { sugerencias: Sugerencia[]; elecciones?: Eleccion[] }) {
  const [indice, setIndice] = useState<number | null>(null);
  const cantidad = sugerencias.length;

  useEffect(() => {
    const hoy = new Date().toDateString();
    const anterior = leer();
    if (cantidad === 0 || anterior?.dia === hoy) return;
    const espera = setTimeout(() => {
      const siguiente = ((anterior?.indice ?? -1) + 1) % cantidad;
      try {
        localStorage.setItem(CLAVE, JSON.stringify({ dia: hoy, indice: siguiente }));
      } catch {}
      setIndice(siguiente);
    }, ESPERA_MS);
    return () => clearTimeout(espera);
  }, [cantidad]);

  const sugerencia = indice === null ? undefined : sugerencias[indice];
  const ruta = sugerencia && rutaDe(sugerencia.enlace.destino, elecciones);
  if (!sugerencia || !ruta) return null;
  return (
    <aside className="aviso-sugerencia" role="status">
      <Icono nombre={sugerencia.icono} tamano={24} />
      <div>
        <strong>{sugerencia.titulo}</strong>
        <p>{sugerencia.texto}</p>
        <Link to={ruta} className="boton boton--primario">
          {sugerencia.enlace.texto}
        </Link>
      </div>
      <button type="button" aria-label="Cerrar" onClick={() => setIndice(null)}>
        <Icono nombre="cerrar" />
      </button>
    </aside>
  );
}

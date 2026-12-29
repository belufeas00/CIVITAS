import { useEffect, useState } from "react";

const ESPERA_AL_ESCRIBIR = 350;

export function useBusqueda(inicial = "") {
  const [texto, setTexto] = useState(inicial);
  const [buscado, setBuscado] = useState(inicial.trim());
  useEffect(() => {
    const espera = setTimeout(() => setBuscado(texto.trim()), ESPERA_AL_ESCRIBIR);
    return () => clearTimeout(espera);
  }, [texto]);
  return { texto, setTexto, buscado };
}

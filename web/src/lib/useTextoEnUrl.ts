import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const ESPERA_AL_ESCRIBIR = 350;

export function useTextoEnUrl(clave: string) {
  const [params, setParams] = useSearchParams();
  const buscado = params.get(clave) ?? "";
  const [texto, setTexto] = useState(buscado);

  useEffect(() => {
    const nuevo = texto.trim();
    if (nuevo === buscado) return;
    const espera = setTimeout(
      () =>
        setParams(
          (previos) => {
            const nuevos = new URLSearchParams(previos);
            if (nuevo) nuevos.set(clave, nuevo);
            else nuevos.delete(clave);
            nuevos.delete("pagina");
            return nuevos;
          },
          { replace: true, preventScrollReset: true },
        ),
      ESPERA_AL_ESCRIBIR,
    );
    return () => clearTimeout(espera);
  }, [texto, buscado, clave, setParams]);

  return { texto, setTexto, buscado };
}

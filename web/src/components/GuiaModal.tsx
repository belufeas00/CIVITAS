import type { FichaPortada, Noticia, Novedad } from "@civitas/shared";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { GuiaContenido } from "./GuiaContenido";

type Props = { ficha: FichaPortada | Novedad | Noticia; onClose: () => void };

export function GuiaModal({ ficha, onClose }: Props) {
  const ventana = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ventana.current?.open) ventana.current?.showModal();
  }, []);
  const cerrar = () => ventana.current?.close();

  return (
    <dialog
      ref={ventana}
      className="guia-modal"
      aria-labelledby="guia-modal-titulo"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && cerrar()}
    >
      <div className="guia guia-modal__cuerpo">
        <button type="button" className="modal-cerrar" onClick={cerrar} aria-label="Cerrar">
          ✕
        </button>
        <GuiaContenido ficha={ficha} titulo={<h2 id="guia-modal-titulo">{ficha.titulo}</h2>} subtitulo="h3" />
        <p className="guia-modal__pagina">
          <Link to={`/guia/${ficha.id}`}>Abrir en su página →</Link>
        </p>
      </div>
    </dialog>
  );
}

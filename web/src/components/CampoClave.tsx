import { useState, type InputHTMLAttributes } from "react";

type Props = {
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
  autoComplete: "current-password" | "new-password";
} & Pick<InputHTMLAttributes<HTMLInputElement>, "aria-describedby">;

export function CampoClave({ etiqueta, valor, alCambiar, ...resto }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="campo-clave">
      <label>
        {etiqueta}
        <input
          type={visible ? "text" : "password"}
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          required
          {...resto}
        />
      </label>
      <button
        type="button"
        className="link-boton"
        aria-label={`${visible ? "Ocultar" : "Mostrar"} ${etiqueta.toLowerCase()}`}
        onClick={() => setVisible(!visible)}
      >
        {visible ? "Ocultar" : "Mostrar"}
      </button>
    </div>
  );
}

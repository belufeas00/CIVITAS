import type { Campo, Relacionados } from "./recursos";

type Valores = Record<string, unknown>;

function Control({
  campo,
  valor,
  relacionados,
  alCambiar,
}: {
  campo: Campo;
  valor: unknown;
  relacionados: Relacionados;
  alCambiar: (valor: unknown) => void;
}) {
  const texto = valor === null || valor === undefined ? "" : String(valor);
  const comun = { required: !campo.opcional, value: texto };
  const cambiarTexto = (nuevo: string) => alCambiar(nuevo === "" && campo.opcional ? null : nuevo);

  switch (campo.tipo) {
    case "largo":
      return <textarea {...comun} rows={4} onChange={(e) => cambiarTexto(e.target.value)} />;
    case "renglones":
      return (
        <textarea
          rows={3}
          value={(valor as string[]).join("\n")}
          onChange={(e) => alCambiar(e.target.value.split("\n"))}
          onBlur={() => alCambiar((valor as string[]).map((r) => r.trim()).filter(Boolean))}
        />
      );
    case "opcion":
      return (
        <select
          {...comun}
          onChange={(e) => (campo.numerico ? alCambiar(Number(e.target.value)) : cambiarTexto(e.target.value))}
        >
          {!campo.numerico && <option value="">{campo.opcional ? "Sin elegir" : "Elegí una opción"}</option>}
          {campo.opciones(relacionados, valor).map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.etiqueta}
            </option>
          ))}
        </select>
      );
    case "color":
      return <input type="color" value={texto || "#999999"} onChange={(e) => alCambiar(e.target.value)} />;
    case "texto":
    case "url":
    case "fecha":
    case "hora": {
      const tipo = { texto: "text", url: "url", fecha: "date", hora: "time" }[campo.tipo];
      const maximo = campo.tipo === "texto" ? campo.largoMaximo : undefined;
      return <input {...comun} type={tipo} maxLength={maximo} onChange={(e) => cambiarTexto(e.target.value)} />;
    }
    default:
      return null;
  }
}

export function CamposDatos({
  campos,
  valores,
  relacionados,
  alCambiar,
}: {
  campos: Campo[];
  valores: Valores;
  relacionados: Relacionados;
  alCambiar: (valores: Valores) => void;
}) {
  return campos.map((campo) => {
    const valor = valores[campo.clave];
    const cambiar = (nuevo: unknown) => alCambiar({ ...valores, [campo.clave]: nuevo });
    const ayuda = campo.ayuda && <span className="texto-secundario">{campo.ayuda}</span>;

    if (campo.tipo === "si-no") {
      return (
        <div key={campo.clave}>
          <label className="campo-si-no">
            <input type="checkbox" checked={!!valor} onChange={(e) => cambiar(e.target.checked)} />
            {campo.etiqueta}
          </label>
          {ayuda}
        </div>
      );
    }

    if (campo.tipo === "varias") {
      const elegidos = valor as string[];
      return (
        <fieldset key={campo.clave}>
          <legend>{campo.etiqueta}</legend>
          {ayuda}
          <div className="filtros-temas">
            {campo.opciones(relacionados, valor).map((o) => (
              <label key={o.valor} className="campo-si-no">
                <input
                  type="checkbox"
                  checked={elegidos.includes(o.valor)}
                  onChange={(e) =>
                    cambiar(e.target.checked ? [...elegidos, o.valor] : elegidos.filter((v) => v !== o.valor))
                  }
                />
                {o.etiqueta}
              </label>
            ))}
          </div>
        </fieldset>
      );
    }

    if (campo.tipo === "lista") {
      const elementos = valor as Valores[];
      return (
        <fieldset key={campo.clave}>
          <legend>{campo.etiqueta}</legend>
          {ayuda}
          {elementos.map((elemento, i) => (
            <div key={i} className="elemento-lista">
              <CamposDatos
                campos={campo.campos}
                valores={elemento}
                relacionados={relacionados}
                alCambiar={(nuevo) => cambiar(elementos.map((e, j) => (j === i ? nuevo : e)))}
              />
              <button
                type="button"
                className="link-boton"
                aria-label={`Quitar elemento ${i + 1} de ${campo.etiqueta}`}
                onClick={() => cambiar(elementos.filter((_, j) => j !== i))}
              >
                Quitar
              </button>
            </div>
          ))}
          <button type="button" className="boton" onClick={() => cambiar([...elementos, { ...campo.nuevo }])}>
            {campo.agregar}
          </button>
        </fieldset>
      );
    }

    return (
      <label key={campo.clave}>
        <span>
          {campo.etiqueta}
          {campo.opcional && <small> (opcional)</small>}
        </span>
        <Control campo={campo} valor={valor} relacionados={relacionados} alCambiar={cambiar} />
        {ayuda}
      </label>
    );
  });
}

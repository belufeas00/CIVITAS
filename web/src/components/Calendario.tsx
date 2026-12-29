import { correrMes, DIAS_DE_LA_SEMANA, diasDelMes, nombreDeDia, nombreDeMes } from "@civitas/shared";

export function Calendario(props: {
  mes: string;
  hoy: string;
  dia: string | null;
  cantidades: Record<string, number>;
  alCambiarMes: (mes: string) => void;
  alElegirDia: (dia: string | null) => void;
}) {
  const { mes, hoy, dia, cantidades, alCambiarMes, alElegirDia } = props;
  const { huecos, dias } = diasDelMes(mes);

  return (
    <section className="calendario" aria-label="Calendario">
      <header>
        <button type="button" aria-label="Mes anterior" onClick={() => alCambiarMes(correrMes(mes, -1))}>
          ←
        </button>
        <h2 aria-live="polite">{nombreDeMes(mes)}</h2>
        <button type="button" aria-label="Mes siguiente" onClick={() => alCambiarMes(correrMes(mes, 1))}>
          →
        </button>
      </header>
      <div className="calendario__grilla">
        {DIAS_DE_LA_SEMANA.map((d) => (
          <span key={d} className="calendario__semana" aria-hidden="true">
            {d}
          </span>
        ))}
        {dias.map((d, i) => {
          const cantidad = cantidades[d] ?? 0;
          return (
            <button
              key={d}
              type="button"
              className={`calendario__dia ${cantidad > 0 ? "calendario__dia--con" : ""}`}
              style={i === 0 ? { gridColumnStart: huecos + 1 } : undefined}
              disabled={cantidad === 0}
              aria-pressed={d === dia}
              aria-current={d === hoy ? "date" : undefined}
              aria-label={`${nombreDeDia(d)}: ${cantidad} ${cantidad === 1 ? "actividad" : "actividades"}`}
              onClick={() => alElegirDia(d === dia ? null : d)}
            >
              {i + 1}
              {cantidad > 0 && <small>{cantidad}</small>}
            </button>
          );
        })}
      </div>
      <p className="texto-secundario">El número chico es la cantidad de actividades. Tocá un día para ver solo ese.</p>
      {mes !== hoy.slice(0, 7) && (
        <button type="button" className="link-boton" onClick={() => alCambiarMes(hoy.slice(0, 7))}>
          Volver a este mes
        </button>
      )}
    </section>
  );
}

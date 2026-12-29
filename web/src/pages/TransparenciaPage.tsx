import { FUENTES_DE_DATOS, ultimaConsulta } from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";

export function TransparenciaPage() {
  const { data: estados = [] } = useQuery({
    queryKey: ["fuentes"],
    queryFn: () => apiClient.listarEstadoFuentes(),
    throwOnError: false,
  });

  return (
    <div>
      <H1>De dónde salen los datos</H1>
      <p>
        Estas son las bases de datos y los sitios que usa CIVITAS. Podés entrar a cada uno y comprobar la información.
      </p>
      <ul className="lista-fuentes">
        {FUENTES_DE_DATOS.map((f) => {
          const consulta = ultimaConsulta(f, estados);
          return (
            <li key={f.datos} className="mensaje">
              <h2>{f.datos}</h2>
              <span className="texto-secundario">{f.organismo}</span>
              <ul className="lista-fuentes__sitios">
                {f.sitios.map((s) => (
                  <li key={s.nombre}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-fuente">
                      {s.nombre} ↗
                    </a>
                  </li>
                ))}
              </ul>
              <p>
                {f.actualizacion}
                {consulta && ` Última actualización: ${new Date(consulta).toLocaleDateString("es-AR")}.`}
              </p>
              {f.limite && (
                <p className="lista-fuentes__limite">
                  <strong>A tener en cuenta:</strong> {f.limite}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p>
        ¿Encontraste un dato equivocado? <Link to="/reclamos">Avisanos</Link>.
      </p>
    </div>
  );
}

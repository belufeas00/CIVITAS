import { ApiError } from "@civitas/shared";
import { Link, useRouteError } from "react-router-dom";
import { H1 } from "./H1";

export function PaginaNoEncontrada() {
  return (
    <div className="tarjeta tarjeta--angosta">
      <H1>No encontramos esta página</H1>
      <p className="texto-secundario">Puede que el enlace esté mal escrito o que el contenido ya no exista.</p>
      <Link to="/">Volver al inicio</Link>
    </div>
  );
}

export function ErrorPagina() {
  const error = useRouteError();
  if (error instanceof ApiError && error.status === 404) return <PaginaNoEncontrada />;
  return (
    <div className="tarjeta tarjeta--angosta" role="alert">
      <H1>No pudimos cargar esta pantalla</H1>
      <p className="texto-secundario">
        Revisá tu conexión y volvé a intentar. Si sigue fallando, probá en unos minutos.
      </p>
      <div className="acciones-eleccion">
        <button className="boton boton--primario" onClick={() => window.location.reload()}>
          Reintentar
        </button>
        <Link to="/" className="boton">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}

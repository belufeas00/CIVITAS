import { nombreDistrito, tituloDesdeMayusculas, type NivelFuente, type PersonaDetalle } from "@civitas/shared";
import { Link } from "react-router-dom";

const ETIQUETA_NIVEL_FUENTE: Record<NivelFuente, string> = {
  A: "Fuente primaria",
  B: "Fuente secundaria",
  C: "Hemeroteca (sin verificar)",
};

export function Historial({ trayectoria, cargosPublicos, candidaturas }: Omit<PersonaDetalle, "nombre">) {
  return (
    <>
      {trayectoria.length > 0 && (
        <>
          <h2>Cargos y mandatos</h2>
          <ul className="historial-votos">
            {trayectoria.map((h) => (
              <li key={h.id} className="fila-voto">
                <span className="fila-voto__contenido">
                  <strong>
                    {h.periodoTexto} · {h.cargo}
                  </strong>
                  <span className="texto-secundario">
                    {h.partido ? `${h.partido} · ` : ""}
                    {h.comoLlego}
                  </span>
                  {h.nota && <span className="texto-secundario">{h.nota}</span>}
                  <span className="texto-secundario">
                    {ETIQUETA_NIVEL_FUENTE[h.nivelFuente]}: {h.fuenteDescripcion}
                    {h.fuenteUrl && (
                      <>
                        {" · "}
                        <a href={h.fuenteUrl} target="_blank" rel="noopener noreferrer" className="link-fuente">
                          Ver fuente ↗
                        </a>
                      </>
                    )}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {cargosPublicos.length > 0 && (
        <>
          <h2>Cargos en el Estado</h2>
          <ul className="historial-votos">
            {cargosPublicos.map((c) => (
              <li key={c.id}>
                <Link to={`/estado/organismos/${c.organismoId}`} className="fila-voto">
                  <span className="fila-voto__contenido">
                    <strong>
                      {c.cargo} · {c.organismoNombre}
                    </strong>
                    <span className="texto-secundario">
                      {c.desde ? new Date(c.desde).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "?"} →{" "}
                      {c.hasta ? new Date(c.hasta).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "en funciones"}
                      {c.normaDesignacion ? ` · ${c.normaDesignacion}` : ""}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      {candidaturas.length > 0 && (
        <>
          <h2>Candidaturas</h2>
          <p className="texto-secundario">Fuente: Cámara Nacional Electoral.</p>
          <ul className="historial-votos">
            {candidaturas.map((c) => (
              <li key={c.id} className="fila-voto">
                <span className="fila-voto__contenido">
                  <strong>
                    {c.anio} ·{" "}
                    {c.camara ? (c.camara === "SENADO" ? "Senado" : "Diputados") : tituloDesdeMayusculas(c.cargo)} ·{" "}
                    {nombreDistrito(c.distrito)}
                  </strong>
                  <span className="texto-secundario">
                    {tituloDesdeMayusculas(c.agrupacion)} · {c.subcategoria.toLowerCase()}
                    {c.posicion !== null ? ` (posición ${c.posicion})` : ""}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

import {
  FOTOS_AUTORIDADES,
  iniciales,
  nombreLegible,
  principalesDelEstado,
  separarPresidencia,
  type NodoOrganigrama,
} from "@civitas/shared";
import { Link } from "react-router-dom";

function Autoridad(props: { organismo: NodoOrganigrama; nombre: string | null; cargo: string; principal?: boolean }) {
  const { organismo, nombre, cargo, principal } = props;
  const foto = nombre ? FOTOS_AUTORIDADES[nombre] : undefined;
  return (
    <Link to={`/estado/organismos/${organismo.id}`} className={`autoridad ${principal ? "autoridad--principal" : ""}`}>
      {foto ? (
        <img src={foto.archivo} alt="" loading="lazy" className="autoridad__foto" />
      ) : (
        <span className="autoridad__foto" aria-hidden="true">
          {nombre ? iniciales(nombre) : "?"}
        </span>
      )}
      <strong>{nombre ?? "Sin datos de quién la preside"}</strong>
      <span className="texto-secundario">{cargo}</span>
    </Link>
  );
}

function autoridadesDe(organismo: NodoOrganigrama, principal = false) {
  if (organismo.titulares.length === 0) {
    return [<Autoridad key={organismo.id} organismo={organismo} nombre={null} cargo={organismo.nombre} />];
  }
  return organismo.titulares.map((t) => (
    <Autoridad
      key={`${organismo.id}-${t.personaNombre}`}
      organismo={organismo}
      nombre={nombreLegible(t.personaNombre)}
      cargo={t.cargo}
      principal={principal}
    />
  ));
}

export function OrganigramaVisual({ arbol }: { arbol: NodoOrganigrama[] }) {
  const { presidencia, jefatura, ministerios, camaras, tribunales } = principalesDelEstado(arbol);
  const congreso = camaras.map(separarPresidencia);
  const vices = congreso.flatMap((c) => c.vices ?? []);
  if (!presidencia && camaras.length === 0 && tribunales.length === 0) return null;

  return (
    <section className="organigrama-visual" aria-label="Quiénes encabezan el Estado">
      {presidencia && (
        <div className="poder">
          <h2>Poder Ejecutivo</h2>
          <div className="poder__nivel">{autoridadesDe(presidencia, true)}</div>
          {jefatura.length > 0 && (
            <div className="poder__nivel poder__nivel--une">{jefatura.flatMap((n) => autoridadesDe(n))}</div>
          )}
          {ministerios.length > 0 && (
            <div className="poder__nivel poder__nivel--une poder__nivel--rama">
              {ministerios.flatMap((n) => autoridadesDe(n))}
            </div>
          )}
        </div>
      )}
      <div className="poderes-restantes">
        {camaras.length > 0 && (
          <div className="poder">
            <h2>Poder Legislativo</h2>
            <div className="poder__nivel">{congreso.flatMap((c) => autoridadesDe(c.preside))}</div>
            {vices.length > 0 && (
              <div className="poder__nivel poder__nivel--une">{vices.flatMap((n) => autoridadesDe(n))}</div>
            )}
          </div>
        )}
        {tribunales.length > 0 && (
          <div className="poder">
            <h2>Poder Judicial</h2>
            <p className="texto-secundario">{tribunales.map((n) => n.nombre).join(" · ")}</p>
            <div className="poder__nivel">{tribunales.flatMap((n) => autoridadesDe(n))}</div>
          </div>
        )}
      </div>
      <details className="creditos-fotos">
        <summary>Créditos de las fotos (recortadas)</summary>
        <ul>
          {Object.entries(FOTOS_AUTORIDADES).map(([nombre, f]) => (
            <li key={nombre}>
              {nombre}: {f.autor}, {f.licencia}.{" "}
              <a href={f.fuente} target="_blank" rel="noopener noreferrer" className="link-fuente">
                Ver original ↗
              </a>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

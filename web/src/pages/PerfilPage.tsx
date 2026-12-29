import { AVISO_FALTA_PROVINCIA, faltaProvincia, mensajeErrorPerfil } from "@civitas/shared";
import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { CampoProvincia } from "../components/CampoProvincia";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";
import { perfilCargado } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";

export function PerfilPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const desde = (useLocation().state as { desde?: string } | null)?.desde;
  const perfil = useAppSelector((s) => s.auth.perfil);
  const { data: temas } = useQuery({ queryKey: ["temas"], queryFn: () => apiClient.listarTemas() });

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [zonaGeografica, setZonaGeografica] = useState("");
  const [temasPrioritarios, setTemasPrioritarios] = useState<string[]>([]);
  const [notif, setNotif] = useState({ notifVotaciones: true, notifPropuestas: true, notifCalendario: true });
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!perfil) return;
    setNombre(perfil.nombre);
    setApellido(perfil.apellido ?? "");
    setZonaGeografica(faltaProvincia(perfil) ? "" : perfil.zonaGeografica!);
    setTemasPrioritarios(perfil.temasPrioritarios);
    setNotif({
      notifVotaciones: perfil.notifVotaciones,
      notifPropuestas: perfil.notifPropuestas,
      notifCalendario: perfil.notifCalendario,
    });
  }, [perfil]);

  function toggleTema(temaId: string) {
    setTemasPrioritarios((actual) =>
      actual.includes(temaId) ? actual.filter((id) => id !== temaId) : [...actual, temaId],
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setGuardado(false);
    setEnviando(true);
    try {
      const actualizado = await apiClient.actualizarPerfil({
        nombre,
        apellido,
        zonaGeografica,
        temasPrioritarios,
        ...notif,
      });
      dispatch(perfilCargado(actualizado));
      if (desde) navigate(desde, { replace: true });
      else setGuardado(true);
    } catch (err) {
      setError(mensajeErrorPerfil(err, "No pudimos guardar los cambios. Intentá de nuevo."));
    } finally {
      setEnviando(false);
    }
  }

  if (!perfil) return <p className="pagina-cargando">Cargando…</p>;

  return (
    <div className="tarjeta tarjeta--angosta">
      <H1>Mi perfil</H1>
      <p className="texto-secundario">{perfil.email}</p>
      {faltaProvincia(perfil) && (
        <p className="est-aviso" role="status">
          {AVISO_FALTA_PROVINCIA}
        </p>
      )}
      <form onSubmit={onSubmit} className="formulario">
        <label>
          Nombre
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        </label>
        <label>
          Apellido
          <input value={apellido} onChange={(e) => setApellido(e.target.value)} />
        </label>
        <CampoProvincia valor={zonaGeografica} alCambiar={setZonaGeografica} />
        <div>
          <p className="texto-secundario">Temas prioritarios</p>
          <div className="filtros-temas">
            {temas?.map((t) => (
              <label key={t.id} className="chip-checkbox">
                <input type="checkbox" checked={temasPrioritarios.includes(t.id)} onChange={() => toggleTema(t.id)} />
                {t.nombre}
              </label>
            ))}
          </div>
        </div>
        <div>
          <p className="texto-secundario">Avisarme (en la app y como notificación del celular) cuando…</p>
          {(
            [
              ["notifVotaciones", "vote un legislador que sigo"],
              ["notifPropuestas", "cambie una propuesta que marqué como favorita"],
              ["notifCalendario", "se acerque una elección (30, 7 y 1 día antes)"],
            ] as const
          ).map(([campo, texto]) => (
            <label key={campo} className="campo-si-no campo-si-no--lista">
              <input
                type="checkbox"
                checked={notif[campo]}
                onChange={(e) =>
                  setNotif((actual) => ({
                    ...actual,
                    [campo]: e.target.checked,
                  }))
                }
              />
              {texto}
            </label>
          ))}
        </div>
        {error && <p className="texto-error">{error}</p>}
        {guardado && <p className="texto-ok">Perfil actualizado.</p>}
        <button type="submit" className="boton boton--primario" disabled={enviando}>
          {enviando ? "Guardando…" : "Guardar cambios"}
        </button>
      </form>
    </div>
  );
}

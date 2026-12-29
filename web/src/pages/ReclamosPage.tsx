import { TIPOS_RECLAMO, type ReclamoInput, type TipoReclamo } from "@civitas/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";
import { useAppSelector } from "../store/hooks";

const VACIO: ReclamoInput = { tipo: "QUEJA", asunto: "", mensaje: "" };

function Formulario() {
  const queryClient = useQueryClient();
  const [datos, setDatos] = useState(VACIO);
  const enviar = useMutation({
    mutationFn: () => apiClient.enviarReclamo(datos),
    onSuccess: () => {
      setDatos(VACIO);
      queryClient.invalidateQueries({ queryKey: ["mis-reclamos"] });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["notificaciones-no-leidas"] });
    },
  });

  return (
    <form
      className="mensaje formulario-reclamo"
      onSubmit={(e) => {
        e.preventDefault();
        enviar.mutate();
      }}
    >
      <label>
        ¿Qué querés hacer?
        <select value={datos.tipo} onChange={(e) => setDatos({ ...datos, tipo: e.target.value as TipoReclamo })}>
          {Object.entries(TIPOS_RECLAMO).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
      </label>
      <label>
        Asunto
        <input
          value={datos.asunto}
          onChange={(e) => setDatos({ ...datos, asunto: e.target.value })}
          required
          minLength={3}
          maxLength={120}
        />
      </label>
      <label>
        Mensaje
        <textarea
          value={datos.mensaje}
          onChange={(e) => setDatos({ ...datos, mensaje: e.target.value })}
          placeholder="Si es un dato equivocado, contanos en qué página está y cuál es el correcto."
          required
          minLength={10}
          maxLength={2000}
          rows={5}
        />
      </label>
      {enviar.error && <p className="texto-error">{enviar.error.message}</p>}
      <p role="status">{enviar.isSuccess && "Recibimos tu mensaje. Te avisamos cuando tenga respuesta."}</p>
      <button className="boton boton--primario" disabled={enviar.isPending}>
        Enviar
      </button>
    </form>
  );
}

function MisMensajes() {
  const { data: mensajes } = useQuery({ queryKey: ["mis-reclamos"], queryFn: () => apiClient.listarMisReclamos() });
  if (!mensajes?.length) return null;
  return (
    <>
      <h2>Tus mensajes</h2>
      <ul className="lista-mensajes">
        {mensajes.map((m) => (
          <li key={m.id} className="mensaje">
            <span className="linea-meta">
              <span className="badge-actividad">{TIPOS_RECLAMO[m.tipo]}</span>
              <span className="texto-secundario">
                {new Date(m.creadoEn).toLocaleDateString("es-AR")} · {m.respuesta ? "Respondido" : "Sin responder"}
              </span>
            </span>
            <strong>{m.asunto}</strong>
            <p className="mensaje__texto">{m.mensaje}</p>
            {m.respuesta && <p className="mensaje__texto mensaje__respuesta">{m.respuesta}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

export function ReclamosPage() {
  const status = useAppSelector((s) => s.auth.status);
  const conSesion = useAppSelector((s) => s.auth.perfil !== null);
  return (
    <div>
      <H1>Quejas y sugerencias</H1>
      <p className="texto-secundario">
        Contanos qué no funciona, qué dato está mal o qué te gustaría cambiar. Lo lee el equipo de CIVITAS y te responde
        acá.
      </p>
      {conSesion ? (
        <>
          <Formulario />
          <MisMensajes />
        </>
      ) : status === "cargando" ? (
        <p className="pagina-cargando">Cargando…</p>
      ) : (
        <p>
          Para escribirnos y recibir la respuesta necesitás una cuenta.{" "}
          <Link to={status === "sin-perfil" ? "/completar-perfil" : "/login"}>
            {status === "sin-perfil" ? "Completar perfil" : "Ingresar"}
          </Link>
        </p>
      )}
    </div>
  );
}

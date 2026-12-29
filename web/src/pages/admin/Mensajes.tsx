import { TIPOS_RECLAMO, type ReclamoAdmin } from "@civitas/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { apiClient } from "../../lib/apiClient";

function Mensaje({ mensaje }: { mensaje: ReclamoAdmin }) {
  const queryClient = useQueryClient();
  const [respuesta, setRespuesta] = useState("");
  const responder = useMutation({
    mutationFn: () => apiClient.responderReclamo(mensaje.id, respuesta),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });

  return (
    <li className="mensaje">
      <span className="linea-meta">
        <span className="badge-actividad">{TIPOS_RECLAMO[mensaje.tipo]}</span>
        <span className="texto-secundario">
          {mensaje.autor} · {new Date(mensaje.creadoEn).toLocaleString("es-AR")}
        </span>
      </span>
      <strong>{mensaje.asunto}</strong>
      <p className="mensaje__texto">{mensaje.mensaje}</p>
      {mensaje.respuesta ? (
        <p className="mensaje__texto mensaje__respuesta">{mensaje.respuesta}</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            responder.mutate();
          }}
        >
          <label>
            Tu respuesta
            <textarea
              value={respuesta}
              onChange={(e) => setRespuesta(e.target.value)}
              required
              minLength={2}
              maxLength={2000}
              rows={3}
            />
          </label>
          {responder.error && <p className="texto-error">{responder.error.message}</p>}
          <button className="boton boton--primario" disabled={responder.isPending}>
            Responder
          </button>
        </form>
      )}
    </li>
  );
}

export function Mensajes() {
  const [respondidos, setRespondidos] = useState(false);
  const { data: mensajes } = useQuery({
    queryKey: ["admin", "mensajes", respondidos],
    queryFn: () => apiClient.listarReclamosAdmin(respondidos),
  });

  return (
    <>
      <div className="filtros-tipo">
        {[false, true].map((r) => (
          <button
            key={String(r)}
            type="button"
            className={`chip-filtro ${respondidos === r ? "chip-filtro--activo" : ""}`}
            aria-pressed={respondidos === r}
            onClick={() => setRespondidos(r)}
          >
            {r ? "Respondidos" : "Sin responder"}
          </button>
        ))}
      </div>
      {!mensajes ? (
        <p className="pagina-cargando">Cargando…</p>
      ) : mensajes.length === 0 ? (
        <p className="texto-secundario">
          {respondidos ? "Todavía no respondiste ningún mensaje." : "No hay mensajes sin responder."}
        </p>
      ) : (
        <ul className="lista-mensajes">
          {mensajes.map((m) => (
            <Mensaje key={m.id} mensaje={m} />
          ))}
        </ul>
      )}
    </>
  );
}

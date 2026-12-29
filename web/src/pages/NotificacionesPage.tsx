import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { EnlaceNotificacion, NombreIcono, Notificacion } from "@civitas/shared";
import { H1 } from "../components/H1";
import { Icono } from "../components/Icono";
import { apiClient } from "../lib/apiClient";

const POR_PAGINA = 20;

function rutaDe(enlace: EnlaceNotificacion | null): string | null {
  if (!enlace) return null;
  if (enlace.tipo === "votacion") return `/legislatura/votaciones/${enlace.camara}/${enlace.actaId}`;
  if (enlace.tipo === "propuesta") return `/partidos/${enlace.partidoId}`;
  if (enlace.tipo === "reclamo") return enlace.paraAdmin ? "/admin?ver=mensajes" : "/reclamos";
  return `/elecciones/${enlace.eleccionId}`;
}

const ICONO: Record<Notificacion["tipo"], NombreIcono> = {
  VOTACION_LEGISLADOR_FAVORITO: "legisladores",
  PROPUESTA_FAVORITA_ACTUALIZADA: "temas",
  CALENDARIO_ELECTORAL: "agenda",
  RECLAMO_NUEVO: "debate",
  RECLAMO_RESPONDIDO: "debate",
};

export function NotificacionesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [pagina, setPagina] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["notificaciones", pagina],
    queryFn: () => apiClient.listarNotificaciones(pagina, POR_PAGINA),
    placeholderData: (anterior) => anterior,
  });

  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: ["notificaciones"] });
    queryClient.invalidateQueries({ queryKey: ["notificaciones-no-leidas"] });
  };
  const marcarTodas = useMutation({
    mutationFn: () => apiClient.marcarTodasLasNotificacionesLeidas(),
    onSuccess: invalidar,
  });

  async function abrir(n: Notificacion) {
    if (!n.leida) {
      await apiClient.marcarNotificacionLeida(n.id).catch(() => {});
      invalidar();
    }
    const ruta = rutaDe(n.enlace);
    if (ruta) navigate(ruta);
  }

  const totalPaginas = data ? Math.max(1, Math.ceil(data.total / POR_PAGINA)) : 1;

  return (
    <div>
      <H1>Notificaciones</H1>
      <p className="texto-secundario">
        Avisos de votaciones de legisladores que seguís, cambios en propuestas favoritas y fechas de elecciones. Elegí
        cuáles recibir desde tu perfil.
      </p>
      {data && data.noLeidas > 0 && (
        <button className="boton" onClick={() => marcarTodas.mutate()} disabled={marcarTodas.isPending}>
          Marcar todas como leídas ({data.noLeidas})
        </button>
      )}
      {isLoading && <p className="pagina-cargando">Cargando…</p>}
      {data?.total === 0 && <p className="texto-secundario">Todavía no tenés notificaciones.</p>}
      <ul className="historial-votos">
        {data?.notificaciones.map((n) => (
          <li key={n.id}>
            <button
              className={`fila-voto fila-voto--boton ${n.leida ? "fila-voto--atenuada" : "fila-voto--no-leida"}`}
              onClick={() => abrir(n)}
            >
              <Icono nombre={ICONO[n.tipo]} />
              <span className="fila-voto__contenido">
                <strong>{n.titulo}</strong>
                <span>{n.cuerpo}</span>
                <span className="texto-secundario">{new Date(n.creadaEn).toLocaleString("es-AR")}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {totalPaginas > 1 && (
        <div className="paginacion">
          <button className="boton" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>
            ← Anterior
          </button>
          <span className="texto-secundario">
            Página {pagina} de {totalPaginas}
          </span>
          <button className="boton" disabled={pagina >= totalPaginas} onClick={() => setPagina((p) => p + 1)}>
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}

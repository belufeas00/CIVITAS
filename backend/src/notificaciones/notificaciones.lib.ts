import { TIPOS_RECLAMO } from "@civitas/shared";
import { Prisma, PrismaClient, Reclamo, TipoNotificacion, VotoValor } from "@prisma/client";

const URL_EXPO_PUSH = "https://exp.host/--/api/v2/push/send";
const TAMANIO_LOTE_PUSH = 100;
const UMBRALES_CALENDARIO = [1, 7, 30];

export type EnlaceNotificacion =
  | { tipo: "votacion"; camara: string; actaId: string }
  | { tipo: "propuesta"; propuestaId: string; partidoId: string }
  | { tipo: "eleccion"; eleccionId: string }
  | { tipo: "reclamo"; paraAdmin: boolean };

export interface NotificacionNueva {
  usuarioId: string;
  tipo: TipoNotificacion;
  titulo: string;
  cuerpo: string;
  enlace: EnlaceNotificacion;
  clave: string;
}

type Log = (mensaje: string) => void;

export async function crearNotificaciones(
  prisma: PrismaClient,
  notificaciones: NotificacionNueva[],
  log: Log = () => {},
) {
  if (notificaciones.length === 0) return 0;

  const existentes = await prisma.notificacion.findMany({
    where: { clave: { in: [...new Set(notificaciones.map((n) => n.clave))] } },
    select: { usuarioId: true, clave: true },
  });
  const yaEstaban = new Set(existentes.map((e) => `${e.usuarioId}|${e.clave}`));
  const nuevas = notificaciones.filter((n) => !yaEstaban.has(`${n.usuarioId}|${n.clave}`));
  if (nuevas.length === 0) return 0;

  await prisma.notificacion.createMany({
    data: nuevas.map((n) => ({ ...n, enlace: n.enlace as Prisma.InputJsonValue })),
    skipDuplicates: true,
  });

  await enviarPush(prisma, nuevas, log).catch((e) => log(`No se pudieron enviar los push: ${(e as Error).message}`));
  return nuevas.length;
}

async function enviarPush(prisma: PrismaClient, notificaciones: NotificacionNueva[], log: Log) {
  if (process.env.PUSH_DESHABILITADO === "true") return;
  const usuarioIds = [...new Set(notificaciones.map((n) => n.usuarioId))];
  const dispositivos = await prisma.dispositivoPush.findMany({ where: { usuarioId: { in: usuarioIds } } });
  if (dispositivos.length === 0) return;

  const tokensPorUsuario = new Map<string, string[]>();
  for (const d of dispositivos) {
    if (!tokensPorUsuario.has(d.usuarioId)) tokensPorUsuario.set(d.usuarioId, []);
    tokensPorUsuario.get(d.usuarioId)!.push(d.token);
  }

  const mensajes = notificaciones.flatMap((n) =>
    (tokensPorUsuario.get(n.usuarioId) ?? []).map((to) => ({
      to,
      title: n.titulo,
      body: n.cuerpo,
      data: { enlace: n.enlace },
      sound: "default",
    })),
  );

  const tokensInvalidos: string[] = [];
  let aceptados = 0;
  for (let i = 0; i < mensajes.length; i += TAMANIO_LOTE_PUSH) {
    const lote = mensajes.slice(i, i + TAMANIO_LOTE_PUSH);
    const res = await fetch(URL_EXPO_PUSH, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(lote),
    });
    if (!res.ok) {
      log(`Expo Push respondió HTTP ${res.status}.`);
      continue;
    }
    const { data } = (await res.json()) as {
      data: { status: string; message?: string; details?: { error?: string } }[];
    };
    data.forEach((ticket, j) => {
      if (ticket.status !== "error") aceptados++;
      else if (ticket.details?.error === "DeviceNotRegistered") tokensInvalidos.push(lote[j].to);
      else log(`Expo Push rechazó un aviso: ${ticket.details?.error ?? ticket.message ?? "sin detalle"}.`);
    });
  }
  if (tokensInvalidos.length > 0)
    await prisma.dispositivoPush.deleteMany({ where: { token: { in: tokensInvalidos } } });
  log(`Push aceptados: ${aceptados} de ${mensajes.length} (${tokensInvalidos.length} tokens dados de baja).`);
}

const VERBO_VOTO: Record<VotoValor, string> = {
  AFIRMATIVO: "votó a favor",
  NEGATIVO: "votó en contra",
  ABSTENCION: "se abstuvo",
  AUSENTE: "estuvo ausente",
};

export async function notificarVotacionNueva(prisma: PrismaClient, votacionId: string, log: Log = () => {}) {
  const votacion = await prisma.votacion.findUnique({
    where: { id: votacionId },
    include: {
      votos: {
        where: { legislador: { favoritos: { some: { usuario: { notifVotaciones: true } } } } },
        include: {
          legislador: {
            include: { favoritos: { where: { usuario: { notifVotaciones: true } }, select: { usuarioId: true } } },
          },
        },
      },
    },
  });
  if (!votacion) return 0;

  const notificaciones = votacion.votos.flatMap((v) =>
    v.legislador.favoritos.map((f) => ({
      usuarioId: f.usuarioId,
      tipo: TipoNotificacion.VOTACION_LEGISLADOR_FAVORITO,
      titulo: `${v.legislador.nombreCompleto} ${VERBO_VOTO[v.voto]}`,
      cuerpo: `${votacion.titulo} (${votacion.fecha.toLocaleDateString("es-AR", { timeZone: "UTC" })}) — resultado: ${votacion.resultado}`,
      enlace: { tipo: "votacion" as const, camara: votacion.camara, actaId: votacion.actaIdOrigen },
      clave: `votacion:${votacion.id}:${v.legisladorId}`,
    })),
  );
  return crearNotificaciones(prisma, notificaciones, log);
}

export async function notificarReclamoNuevo(prisma: PrismaClient, reclamo: Reclamo, log: Log = () => {}) {
  const admins = await prisma.usuario.findMany({ where: { rol: "ADMIN" }, select: { id: true } });
  return crearNotificaciones(
    prisma,
    admins.map((a) => ({
      usuarioId: a.id,
      tipo: TipoNotificacion.RECLAMO_NUEVO,
      titulo: `Nuevo mensaje: ${TIPOS_RECLAMO[reclamo.tipo].toLowerCase()}`,
      cuerpo: reclamo.asunto,
      enlace: { tipo: "reclamo" as const, paraAdmin: true },
      clave: `reclamo:${reclamo.id}`,
    })),
    log,
  );
}

export async function notificarReclamoRespondido(prisma: PrismaClient, reclamo: Reclamo, log: Log = () => {}) {
  return crearNotificaciones(
    prisma,
    [
      {
        usuarioId: reclamo.usuarioId,
        tipo: TipoNotificacion.RECLAMO_RESPONDIDO,
        titulo: "Respondimos tu mensaje",
        cuerpo: reclamo.asunto,
        enlace: { tipo: "reclamo", paraAdmin: false },
        clave: `reclamo:${reclamo.id}:respuesta`,
      },
    ],
    log,
  );
}

export async function notificarPropuestaActualizada(prisma: PrismaClient, versionId: string, log: Log = () => {}) {
  const version = await prisma.propuestaVersion.findUnique({
    where: { id: versionId },
    include: {
      propuesta: {
        include: {
          partido: true,
          favoritos: { where: { usuario: { notifPropuestas: true } }, select: { usuarioId: true } },
        },
      },
    },
  });
  if (!version) return 0;
  const { propuesta } = version;
  return crearNotificaciones(
    prisma,
    propuesta.favoritos.map((f) => ({
      usuarioId: f.usuarioId,
      tipo: TipoNotificacion.PROPUESTA_FAVORITA_ACTUALIZADA,
      titulo: `Cambió una propuesta que seguís (${propuesta.partido.siglas ?? propuesta.partido.nombre})`,
      cuerpo: `"${propuesta.titulo}" tiene una nueva versión (v${version.version}).`,
      enlace: { tipo: "propuesta" as const, propuestaId: propuesta.id, partidoId: propuesta.partidoId },
      clave: `propuesta:${version.id}`,
    })),
    log,
  );
}

export async function notificarCalendarioElectoral(prisma: PrismaClient, hoy = new Date(), log: Log = () => {}) {
  const inicioHoy = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const limite = new Date(inicioHoy + Math.max(...UMBRALES_CALENDARIO) * 86_400_000);
  const elecciones = await prisma.eleccion.findMany({
    where: { activa: true, fecha: { gte: new Date(inicioHoy), lte: limite } },
  });
  if (elecciones.length === 0) return 0;

  const usuarios = await prisma.usuario.findMany({ where: { notifCalendario: true }, select: { id: true } });
  const notificaciones: NotificacionNueva[] = [];
  for (const e of elecciones) {
    const dia = Date.UTC(e.fecha.getUTCFullYear(), e.fecha.getUTCMonth(), e.fecha.getUTCDate());
    const dias = Math.round((dia - inicioHoy) / 86_400_000);
    const umbral = UMBRALES_CALENDARIO.find((u) => dias <= u);
    if (umbral === undefined) continue;
    const cuando = dias === 0 ? "hoy" : dias === 1 ? "mañana" : `en ${dias} días`;
    for (const u of usuarios) {
      notificaciones.push({
        usuarioId: u.id,
        tipo: TipoNotificacion.CALENDARIO_ELECTORAL,
        titulo: `${e.nombre}: ${cuando}`,
        cuerpo: `Se vota el ${e.fecha.toLocaleDateString("es-AR", { timeZone: "UTC" })}. Revisá candidatos y propuestas antes de votar.`,
        enlace: { tipo: "eleccion", eleccionId: e.id },
        clave: `eleccion:${e.id}:${umbral}d`,
      });
    }
  }
  return crearNotificaciones(prisma, notificaciones, log);
}

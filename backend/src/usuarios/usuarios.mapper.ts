import { UsuarioPerfil } from "@civitas/shared";
import { Usuario, UsuarioTemaPrioritario } from "@prisma/client";

type UsuarioConTemas = Usuario & { temasPrioritarios: UsuarioTemaPrioritario[] };

export function mapUsuarioAPerfil(usuario: UsuarioConTemas): UsuarioPerfil {
  return {
    id: usuario.id,
    firebaseUid: usuario.firebaseUid,
    email: usuario.email,
    nombre: usuario.nombre,
    apellido: usuario.apellido,
    pais: usuario.pais,
    anioNacimiento: usuario.anioNacimiento,
    zonaGeografica: usuario.zonaGeografica,
    rol: usuario.rol,
    temasPrioritarios: usuario.temasPrioritarios.map((t) => t.temaId),
    notifVotaciones: usuario.notifVotaciones,
    notifPropuestas: usuario.notifPropuestas,
    notifCalendario: usuario.notifCalendario,
    createdAt: usuario.createdAt.toISOString(),
  };
}

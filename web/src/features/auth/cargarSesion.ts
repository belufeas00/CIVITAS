import { ApiError } from "@civitas/shared";
import type { User } from "firebase/auth";
import { apiClient } from "../../lib/apiClient";
import {
  emailSinVerificar,
  perfilCargado,
  perfilNoDisponible,
  perfilNoExiste,
  sesionFirebaseIniciada,
} from "../../store/authSlice";
import type { AppDispatch } from "../../store/store";

export async function cargarSesion(user: User, dispatch: AppDispatch) {
  dispatch(sesionFirebaseIniciada({ firebaseUid: user.uid, email: user.email }));
  if (!user.emailVerified) {
    dispatch(emailSinVerificar());
    return;
  }
  try {
    const { claims } = await user.getIdTokenResult();
    if (!claims.email_verified) await user.getIdToken(true);
    dispatch(perfilCargado(await apiClient.obtenerPerfil()));
  } catch (err) {
    dispatch(err instanceof ApiError && err.status === 404 ? perfilNoExiste() : perfilNoDisponible());
  }
}

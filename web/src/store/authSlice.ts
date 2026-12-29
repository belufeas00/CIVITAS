import type { UsuarioPerfil } from "@civitas/shared";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type AuthStatus = "cargando" | "anonimo" | "sin-verificar" | "sin-perfil" | "sin-conexion" | "listo";

interface AuthState {
  status: AuthStatus;
  firebaseUid: string | null;
  email: string | null;
  perfil: UsuarioPerfil | null;
}

const initialState: AuthState = {
  status: "cargando",
  firebaseUid: null,
  email: null,
  perfil: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sesionAnonima(state) {
      state.status = "anonimo";
      state.firebaseUid = null;
      state.email = null;
      state.perfil = null;
    },
    sesionFirebaseIniciada(state, action: PayloadAction<{ firebaseUid: string; email: string | null }>) {
      state.status = "cargando";
      state.firebaseUid = action.payload.firebaseUid;
      state.email = action.payload.email;
      state.perfil = null;
    },
    emailSinVerificar(state) {
      state.status = "sin-verificar";
    },
    perfilNoDisponible(state) {
      state.status = "sin-conexion";
    },
    perfilNoExiste(state) {
      state.status = "sin-perfil";
    },
    perfilCargado(state, action: PayloadAction<UsuarioPerfil>) {
      state.status = "listo";
      state.perfil = action.payload;
    },
  },
});

export const {
  sesionAnonima,
  sesionFirebaseIniciada,
  emailSinVerificar,
  perfilCargado,
  perfilNoDisponible,
  perfilNoExiste,
} = authSlice.actions;
export default authSlice.reducer;

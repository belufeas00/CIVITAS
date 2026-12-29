import { ApiError, type UsuarioPerfil } from "@civitas/shared";
import { onAuthStateChanged } from "firebase/auth";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { apiClient } from "../../lib/apiClient";
import { auth } from "../../lib/firebase";

export type AuthStatus = "cargando" | "anonimo" | "sin-verificar" | "sin-perfil" | "sin-conexion" | "listo";

interface AuthContextValue {
  status: AuthStatus;
  perfil: UsuarioPerfil | null;
  setPerfil: (p: UsuarioPerfil) => void;
  reintentar: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  status: "cargando",
  perfil: null,
  setPerfil: () => {},
  reintentar: () => {},
});

export function AuthContextProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("cargando");
  const [perfil, setPerfilState] = useState<UsuarioPerfil | null>(null);

  useEffect(() => {
    if (!auth) {
      setStatus("anonimo");
      return;
    }
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStatus("anonimo");
        setPerfilState(null);
        return;
      }
      await cargarPerfil();
    });
  }, []);

  async function cargarPerfil() {
    const user = auth?.currentUser;
    if (!user) return;
    if (!user.emailVerified) {
      setStatus("sin-verificar");
      return;
    }
    setStatus("cargando");
    try {
      const { claims } = await user.getIdTokenResult();
      if (!claims.email_verified) await user.getIdToken(true);
      setPerfilState(await apiClient.obtenerPerfil());
      setStatus("listo");
    } catch (error) {
      setStatus(error instanceof ApiError && error.status === 404 ? "sin-perfil" : "sin-conexion");
    }
  }

  function setPerfil(p: UsuarioPerfil) {
    setPerfilState(p);
    setStatus("listo");
  }

  return (
    <AuthContext.Provider value={{ status, perfil, setPerfil, reintentar: cargarPerfil }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

import { onAuthStateChanged } from "firebase/auth";
import { useEffect, type ReactNode } from "react";
import { auth } from "../../lib/firebase";
import { sesionAnonima } from "../../store/authSlice";
import { useAppDispatch } from "../../store/hooks";
import { cargarSesion } from "./cargarSesion";

export function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!auth) {
      dispatch(sesionAnonima());
      return;
    }
    return onAuthStateChanged(auth, (user) => {
      if (user) void cargarSesion(user, dispatch);
      else dispatch(sesionAnonima());
    });
  }, [dispatch]);

  return <>{children}</>;
}

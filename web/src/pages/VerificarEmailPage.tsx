import { mensajeErrorAuth } from "@civitas/shared";
import { sendEmailVerification, signOut } from "firebase/auth";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { H1 } from "../components/H1";
import { cargarSesion } from "../features/auth/cargarSesion";
import { auth } from "../lib/firebase";
import { useAppDispatch, useAppSelector } from "../store/hooks";

export function VerificarEmailPage() {
  const dispatch = useAppDispatch();
  const { status, email } = useAppSelector((s) => s.auth);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  if (status === "anonimo") return <Navigate to="/login" replace />;
  if (status === "sin-perfil") return <Navigate to="/completar-perfil" replace />;
  if (status === "listo") return <Navigate to="/" replace />;
  if (status !== "sin-verificar") return <p className="pagina-cargando">Cargando…</p>;

  async function intentar(accion: () => Promise<void>, siFalla: string) {
    setMensaje(null);
    setError(null);
    setOcupado(true);
    try {
      await accion();
    } catch (err) {
      setError(mensajeErrorAuth(err, siFalla));
    } finally {
      setOcupado(false);
    }
  }

  const confirmar = () =>
    intentar(async () => {
      const user = auth!.currentUser!;
      await user.reload();
      if (user.emailVerified) await cargarSesion(user, dispatch);
      else setError("Todavía no figura confirmado. Abrí el enlace del email y volvé a probar.");
    }, "No pudimos comprobarlo. Volvé a intentar.");

  const reenviar = () =>
    intentar(async () => {
      await sendEmailVerification(auth!.currentUser!);
      setMensaje("Listo, te mandamos otro email.");
    }, "No pudimos mandar el email. Volvé a intentar en unos minutos.");

  return (
    <div className="tarjeta tarjeta--angosta">
      <H1>Confirmá tu email</H1>
      <p>
        Te mandamos un enlace a <strong>{email}</strong>. Abrilo y después volvé a esta página. Si no lo ves, revisá el
        correo no deseado.
      </p>
      <div className="formulario">
        {error && (
          <p className="texto-error" role="alert">
            {error}
          </p>
        )}
        {mensaje && (
          <p className="texto-ok" role="status">
            {mensaje}
          </p>
        )}
        <button type="button" className="boton boton--primario" onClick={confirmar} disabled={ocupado}>
          Ya lo confirmé
        </button>
        <button type="button" className="link-boton" onClick={reenviar} disabled={ocupado}>
          Mandar otro email
        </button>
        <button type="button" className="link-boton" onClick={() => auth && signOut(auth)}>
          Usar otra cuenta
        </button>
      </div>
    </div>
  );
}

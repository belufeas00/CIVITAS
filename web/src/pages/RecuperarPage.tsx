import { codigoErrorAuth, mensajeErrorAuth, normalizarEmail } from "@civitas/shared";
import { sendPasswordResetEmail } from "firebase/auth";
import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { FirebaseNoConfigurado } from "../components/FirebaseNoConfigurado";
import { H1 } from "../components/H1";
import { auth } from "../lib/firebase";

export function RecuperarPage() {
  const [email, setEmail] = useState((useLocation().state as { email?: string } | null)?.email ?? "");
  const [enviadoA, setEnviadoA] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (!auth) return <FirebaseNoConfigurado />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const destino = normalizarEmail(email);
    setError(null);
    setEnviadoA(null);
    setEnviando(true);
    try {
      await sendPasswordResetEmail(auth!, destino);
      setEnviadoA(destino);
    } catch (err) {
      if (codigoErrorAuth(err) === "auth/user-not-found") setEnviadoA(destino);
      else setError(mensajeErrorAuth(err, "No pudimos mandar el email. Volvé a intentar en unos minutos."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="tarjeta tarjeta--angosta">
      <H1>Me olvidé la contraseña</H1>
      <p>Escribí el email de tu cuenta y te mandamos un enlace para elegir una contraseña nueva.</p>
      <form onSubmit={onSubmit} className="formulario">
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        {error && (
          <p className="texto-error" role="alert">
            {error}
          </p>
        )}
        {enviadoA && (
          <p className="texto-ok" role="status">
            Si hay una cuenta con {enviadoA}, en unos minutos te llega el enlace. Si no lo ves, revisá el correo no
            deseado.
          </p>
        )}
        <button type="submit" className="boton boton--primario" disabled={enviando}>
          {enviando ? "Enviando…" : enviadoA ? "Mandar otro email" : "Mandar el enlace"}
        </button>
      </form>
      <p>
        <Link to="/login">Volver a ingresar</Link>
      </p>
    </div>
  );
}

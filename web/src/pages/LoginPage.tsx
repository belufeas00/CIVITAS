import { mensajeErrorAuth, normalizarEmail } from "@civitas/shared";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CampoClave } from "../components/CampoClave";
import { FirebaseNoConfigurado } from "../components/FirebaseNoConfigurado";
import { H1 } from "../components/H1";
import { auth } from "../lib/firebase";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();
  const desde = (useLocation().state as { desde?: string } | null)?.desde ?? "/";

  if (!auth) return <FirebaseNoConfigurado />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await signInWithEmailAndPassword(auth!, normalizarEmail(email), password);
      navigate(desde, { replace: true });
    } catch (err) {
      setError(mensajeErrorAuth(err, "Email o contraseña incorrectos."));
      setEnviando(false);
    }
  }

  return (
    <div className="tarjeta tarjeta--angosta">
      <H1>Ingresar</H1>
      <form onSubmit={onSubmit} className="formulario">
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <CampoClave etiqueta="Contraseña" valor={password} alCambiar={setPassword} autoComplete="current-password" />
        <Link to="/recuperar" state={{ email }}>
          Me olvidé la contraseña
        </Link>
        {error && (
          <p className="texto-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="boton boton--primario" disabled={enviando}>
          {enviando ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
      <p>
        ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
      </p>
    </div>
  );
}

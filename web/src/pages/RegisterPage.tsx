import { codigoErrorAuth, mensajeErrorAuth, normalizarEmail, problemaRegistro, requisitosClave } from "@civitas/shared";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CampoClave } from "../components/CampoClave";
import { FirebaseNoConfigurado } from "../components/FirebaseNoConfigurado";
import { H1 } from "../components/H1";
import { auth } from "../lib/firebase";

export function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [yaExiste, setYaExiste] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  if (!auth) return <FirebaseNoConfigurado />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const problema = problemaRegistro(email, password, repetida);
    setError(problema);
    setYaExiste(false);
    if (problema) return;
    setEnviando(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth!, normalizarEmail(email), password);
      await sendEmailVerification(user).catch(() => {});
      navigate("/verificar-email");
    } catch (err) {
      setYaExiste(codigoErrorAuth(err) === "auth/email-already-in-use");
      setError(mensajeErrorAuth(err, "No pudimos crear la cuenta. Volvé a intentar en unos minutos."));
      setEnviando(false);
    }
  }

  return (
    <div className="tarjeta tarjeta--angosta">
      <H1>Crear cuenta</H1>
      <form onSubmit={onSubmit} className="formulario">
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            aria-describedby="ayuda-email"
            required
          />
          <small id="ayuda-email">Te vamos a mandar un enlace para confirmarlo.</small>
        </label>
        <CampoClave
          etiqueta="Contraseña"
          valor={password}
          alCambiar={setPassword}
          autoComplete="new-password"
          aria-describedby="requisitos-clave"
        />
        <ul id="requisitos-clave" className="requisitos-clave">
          {requisitosClave(password, email).map((r) => (
            <li key={r.texto} className={r.cumple ? "requisitos-clave__ok" : undefined}>
              <span role="img" aria-label={r.cumple ? "Listo:" : "Falta:"}>
                {r.cumple ? "✓" : "○"}
              </span>{" "}
              {r.texto}
            </li>
          ))}
        </ul>
        <CampoClave
          etiqueta="Repetí la contraseña"
          valor={repetida}
          alCambiar={setRepetida}
          autoComplete="new-password"
        />
        {error && (
          <p className="texto-error" role="alert">
            {error}
          </p>
        )}
        {yaExiste && (
          <Link to="/recuperar" state={{ email }}>
            Recuperar mi contraseña
          </Link>
        )}
        <button type="submit" className="boton boton--primario" disabled={enviando}>
          {enviando ? "Creando la cuenta…" : "Crear cuenta"}
        </button>
      </form>
      <p>
        ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
      </p>
    </div>
  );
}

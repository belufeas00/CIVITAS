import {
  AVISO_ESTADISTICAS,
  EDAD_MINIMA,
  LARGO_MAXIMO_NOMBRE,
  mensajeErrorPerfil,
  problemaPerfil,
} from "@civitas/shared";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { CampoProvincia } from "../components/CampoProvincia";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";
import { perfilCargado } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";

export function CompletarPerfilPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const email = useAppSelector((s) => s.auth.email);

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [pais, setPais] = useState("Argentina");
  const [provincia, setProvincia] = useState("");
  const [anioNacimiento, setAnioNacimiento] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const datos = {
      nombre: nombre.trim(),
      apellido: apellido.trim() || undefined,
      pais: pais.trim(),
      anioNacimiento: Number(anioNacimiento),
      zonaGeografica: provincia,
    };
    const problema = problemaPerfil(datos);
    setError(problema);
    if (problema) return;
    setEnviando(true);
    try {
      const perfil = await apiClient.completarPerfil(datos);
      dispatch(perfilCargado(perfil));
      navigate("/");
    } catch (err) {
      setError(mensajeErrorPerfil(err, "No pudimos guardar tu perfil. Volvé a intentar en unos minutos."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="tarjeta tarjeta--angosta">
      <H1>Completá tu perfil</H1>
      <p className="texto-secundario">{email}</p>
      <form onSubmit={onSubmit} className="formulario">
        <label>
          Nombre
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            maxLength={LARGO_MAXIMO_NOMBRE}
            autoComplete="given-name"
            required
          />
        </label>
        <label>
          <span>
            Apellido <small>(opcional)</small>
          </span>
          <input
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
            maxLength={LARGO_MAXIMO_NOMBRE}
            autoComplete="family-name"
          />
        </label>
        <label>
          País
          <input
            value={pais}
            onChange={(e) => setPais(e.target.value)}
            maxLength={LARGO_MAXIMO_NOMBRE}
            autoComplete="country-name"
            required
          />
        </label>
        <CampoProvincia valor={provincia} alCambiar={setProvincia} />
        <label>
          Año de nacimiento
          <input
            type="number"
            value={anioNacimiento}
            onChange={(e) => setAnioNacimiento(e.target.value)}
            placeholder="Por ejemplo, 1998"
            required
          />
          <small>Hay que tener al menos {EDAD_MINIMA} años.</small>
        </label>
        <p className="texto-secundario">{AVISO_ESTADISTICAS}</p>
        {error && (
          <p className="texto-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="boton boton--primario" disabled={enviando}>
          {enviando ? "Guardando…" : "Guardar y continuar"}
        </button>
      </form>
    </div>
  );
}

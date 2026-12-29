import { ApiError } from "./apiClient";
import { PROVINCIAS_PERFIL, sinTildes } from "./texto";
import type { ActualizarPerfilInput, CompletarPerfilInput, UsuarioPerfil } from "./types";

export const LARGO_MINIMO_CLAVE = 8;

const MENSAJES: Record<string, string> = {
  "auth/email-already-in-use": "Ya existe una cuenta con ese email. Ingresá o recuperá tu contraseña.",
  "auth/invalid-email": "El email no es válido.",
  "auth/weak-password": "La contraseña es muy débil. Usá al menos 8 caracteres, con letras y números.",
  "auth/password-does-not-meet-requirements": "La contraseña no cumple con lo que se pide.",
  "auth/too-many-requests": "Demasiados intentos. Esperá unos minutos y volvé a probar.",
  "auth/network-request-failed": "No hay conexión. Revisá tu internet y volvé a intentar.",
  "auth/user-disabled": "Esta cuenta está deshabilitada.",
};

export function mensajeErrorAuth(error: unknown, porDefecto: string): string {
  const codigo = (error as { code?: unknown } | null)?.code;
  return (typeof codigo === "string" && MENSAJES[codigo]) || porDefecto;
}

export const codigoErrorAuth = (error: unknown) => (error as { code?: unknown } | null)?.code;

export const normalizarEmail = (email: string) => email.trim().toLowerCase();

const CLAVES_COMUNES = [
  ...["password", "contrasena", "clave", "qwerty", "qwertyuiop", "abc", "abcd", "asd", "asdf", "asdfgh"],
  ...["argentina", "civitas", "hola", "admin", "usuario", "messi", "boca", "river", "teamo", "iloveyou"],
];

export interface RequisitoClave {
  texto: string;
  cumple: boolean;
  error: string;
}

export function requisitosClave(clave: string, email = ""): RequisitoClave[] {
  const enMinuscula = sinTildes(clave).toLowerCase();
  const usuario = normalizarEmail(email).split("@")[0];
  const facil =
    CLAVES_COMUNES.includes(enMinuscula.replace(/[^a-z]/g, "")) ||
    (usuario.length > 3 && enMinuscula.includes(usuario));
  return [
    {
      texto: `Al menos ${LARGO_MINIMO_CLAVE} caracteres`,
      cumple: clave.length >= LARGO_MINIMO_CLAVE,
      error: `La contraseña tiene que tener al menos ${LARGO_MINIMO_CLAVE} caracteres.`,
    },
    {
      texto: "Letras y números",
      cumple: /[a-z]/.test(enMinuscula) && /\d/.test(clave),
      error: "La contraseña tiene que tener letras y números.",
    },
    {
      texto: "Difícil de adivinar: sin tu email ni palabras muy usadas",
      cumple: clave !== "" && !facil,
      error: "Esa contraseña es fácil de adivinar. No uses tu email ni palabras muy comunes.",
    },
  ];
}

export function problemaRegistro(email: string, clave: string, repetida: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizarEmail(email)))
    return "Revisá el email: tiene que ser como nombre@ejemplo.com.";
  const falta = requisitosClave(clave, email).find((r) => !r.cumple);
  if (falta) return falta.error;
  if (clave !== repetida) return "Las dos contraseñas no son iguales.";
  return null;
}

export const EDAD_MINIMA = 13;
const EDAD_MAXIMA = 120;
export const LARGO_MAXIMO_NOMBRE = 60;
const SOLO_NOMBRE = /^\p{L}[\p{L}\p{M}' ’.-]*$/u;

function problemaNombre(valor: string, cual: string): string | null {
  const nombre = valor.normalize("NFC").trim();
  if (nombre.length < 2) return `Escribí ${cual}, con al menos 2 letras.`;
  if (nombre.length > LARGO_MAXIMO_NOMBRE) return `Revisá ${cual}: es demasiado largo.`;
  return SOLO_NOMBRE.test(nombre) ? null : `Revisá ${cual}: solo puede tener letras.`;
}

export function problemaPerfil(
  datos: Partial<Pick<CompletarPerfilInput, "pais" | "anioNacimiento">> & ActualizarPerfilInput,
  ahora = new Date(),
): string | null {
  const { nombre, apellido, pais, anioNacimiento, zonaGeografica } = datos;
  if (nombre !== undefined) {
    const problema = problemaNombre(nombre, "tu nombre");
    if (problema) return problema;
  }
  if (apellido) {
    const problema = problemaNombre(apellido, "tu apellido");
    if (problema) return problema;
  }
  if (pais !== undefined) {
    const problema = problemaNombre(pais, "tu país");
    if (problema) return problema;
  }
  if (anioNacimiento !== undefined) {
    const edad = ahora.getFullYear() - anioNacimiento;
    if (!Number.isInteger(anioNacimiento) || edad < 0 || edad > EDAD_MAXIMA)
      return "Revisá el año de nacimiento: van las cuatro cifras, por ejemplo 1998.";
    if (edad < EDAD_MINIMA) return `Para tener una cuenta hay que tener al menos ${EDAD_MINIMA} años.`;
  }
  if (zonaGeografica !== undefined && !PROVINCIAS_PERFIL.includes(zonaGeografica)) return "Elegí tu provincia.";
  return null;
}

export const faltaProvincia = (perfil: UsuarioPerfil) => !PROVINCIAS_PERFIL.includes(perfil.zonaGeografica ?? "");
export const AVISO_FALTA_PROVINCIA =
  "Elegí tu provincia para seguir usando tu cuenta. Es un dato nuevo que pedimos una sola vez.";

export const mensajeErrorPerfil = (error: unknown, porDefecto: string) =>
  error instanceof ApiError && error.status === 400 ? error.message : porDefecto;

import { sinTildes, type PersonaEncontrada } from "@civitas/shared";

export interface PersonaIndexada extends PersonaEncontrada {
  peso: number;
}

const palabras = (texto: string) =>
  sinTildes(texto)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

export function buscarPersonas(personas: PersonaIndexada[], query: string): PersonaIndexada[] {
  const buscadas = palabras(query);
  return personas
    .filter((p) => {
      const delNombre = palabras(p.nombre);
      return buscadas.every((b) => delNombre.some((n) => n.startsWith(b)));
    })
    .sort((a, b) => b.peso - a.peso || a.nombre.localeCompare(b.nombre));
}

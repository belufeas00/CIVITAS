import { PROVINCIAS_PERFIL, RANGOS_EDAD } from "@civitas/shared";
import type { CuadroPorEdad, EstadisticasAdmin, FilaProvincia, GrupoRespuestas, RangoEdad } from "@civitas/shared";

export const MINIMO_PERSONAS = 5;

export function gruposVisibles(personas: number[], minimo = MINIMO_PERSONAS): { total: boolean; rangos: boolean[] } {
  const total = personas.reduce((a, b) => a + b, 0);
  const rangos = personas.map((n) => n >= minimo);
  const ocultas = () => personas.reduce((suma, n, i) => suma + (rangos[i] ? 0 : n), 0);
  while (ocultas() > 0 && ocultas() < minimo && rangos.includes(true)) {
    const visibles = personas.map((n, i) => ({ n, i })).filter(({ i }) => rangos[i]);
    rangos[visibles.sort((a, b) => a.n - b.n)[0].i] = false;
  }
  return { total: total >= minimo, rangos };
}

export function contarPorGrupo(grupos: readonly string[], suyos: string[]): number[] {
  return grupos.map((g) => suyos.filter((x) => x === g).length);
}

export const contarPorRango = (rangos: RangoEdad[]) => contarPorGrupo(RANGOS_EDAD, rangos);

export const SIN_PROVINCIA = "Sin provincia cargada";
export const GRUPOS_PROVINCIA = [...PROVINCIAS_PERFIL, SIN_PROVINCIA];
export const grupoProvincia = (zona: string | null) =>
  zona && PROVINCIAS_PERFIL.includes(zona) ? zona : SIN_PROVINCIA;

export interface PersonaDeProvincia {
  provincia: string;
  terminoTest: boolean;
  temas: string[];
}

export function cuadroProvincias(
  personas: PersonaDeProvincia[],
  minimo = MINIMO_PERSONAS,
): EstadisticasAdmin["provincias"] {
  const contar = (lista: PersonaDeProvincia[]) =>
    contarPorGrupo(
      GRUPOS_PROVINCIA,
      lista.map((p) => p.provincia),
    );
  const registradas = contar(personas);
  const conTest = contar(personas.filter((p) => p.terminoTest));
  const visibles = gruposVisibles(registradas, minimo).rangos;
  const visiblesTest = gruposVisibles(conTest, minimo).rangos;
  const filas = GRUPOS_PROVINCIA.flatMap((nombre, i): FilaProvincia[] => {
    if (!visibles[i]) return [];
    const veces = new Map<string, number>();
    for (const tema of personas.filter((p) => p.provincia === nombre).flatMap((p) => p.temas)) {
      veces.set(tema, (veces.get(tema) ?? 0) + 1);
    }
    const [principal] = [...veces].sort(([a, x], [b, y]) => y - x || a.localeCompare(b, "es"));
    return [
      {
        nombre,
        personas: registradas[i],
        terminaronTest: visiblesTest[i] ? conTest[i] : null,
        temaPrincipal: principal
          ? { nombre: principal[0], porcentaje: redondear((principal[1] / registradas[i]) * 100) }
          : null,
      },
    ];
  }).sort((a, b) => b.personas - a.personas);
  return { filas, ocultas: personas.length - filas.reduce((suma, f) => suma + f.personas, 0) };
}

const redondear = (n: number) => Math.round(n * 10) / 10;

export interface FilaCruda {
  nombre: string;
  valores: { rango: RangoEdad; valor: number }[];
}

export function cuadroPorPersona(filas: FilaCruda[], personas: number[], minimo = MINIMO_PERSONAS): CuadroPorEdad {
  const visibles = gruposVisibles(personas, minimo);
  const todas = personas.reduce((a, b) => a + b, 0);
  const sumar = (valores: FilaCruda["valores"]) => valores.reduce((a, v) => a + v.valor, 0);
  return {
    filas: filas
      .map(({ nombre, valores }) => ({
        nombre,
        total: visibles.total ? redondear(sumar(valores) / todas) : null,
        porRango: RANGOS_EDAD.map((r, i) =>
          visibles.rangos[i] ? redondear(sumar(valores.filter((v) => v.rango === r)) / personas[i]) : null,
        ),
      }))
      .sort((a, b) => (b.total ?? 0) - (a.total ?? 0) || a.nombre.localeCompare(b.nombre, "es")),
  };
}

export function gruposDeRespuestas(
  opcionIds: string[],
  respuestas: { grupo: string; opcionId: string }[],
  grupos: readonly string[] = RANGOS_EDAD,
  minimo = MINIMO_PERSONAS,
): GrupoRespuestas[] {
  const personas = contarPorGrupo(
    grupos,
    respuestas.map((r) => r.grupo),
  );
  const visibles = gruposVisibles(personas, minimo);
  const grupo = (nombre: string, visible: boolean, propias: typeof respuestas): GrupoRespuestas => ({
    grupo: nombre,
    personas: visible ? propias.length : null,
    porcentajes: visible
      ? opcionIds.map((id) => redondear((propias.filter((r) => r.opcionId === id).length / propias.length) * 100))
      : [],
  });
  return [
    grupo("Todas las edades", visibles.total, respuestas),
    ...grupos.map((g, i) =>
      grupo(
        g,
        visibles.rangos[i],
        respuestas.filter((x) => x.grupo === g),
      ),
    ),
  ];
}

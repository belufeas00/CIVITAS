import { normalizarNombre } from "../legislatura/texto.util";

interface ReglaPartido {
  nombrePartido: string;
  coincide: (agrupacionNormalizada: string) => boolean;
}

const REGLAS: ReglaPartido[] = [
  { nombrePartido: "La Libertad Avanza", coincide: (n) => n.includes("AVANZA") && n.includes("LIBERTAD") },
  {
    nombrePartido: "Frente de Todos",
    coincide: (n) =>
      n.includes("FRENTE DE TODOS") ||
      n.includes("FRENTE PARA LA VICTORIA") ||
      n.includes("FRENTE DE LA VICTORIA") ||
      n.includes("UNION POR LA PATRIA") ||
      n.includes("FUERZA PATRIA") ||
      n.includes("UNIDAD CIUDADANA"),
  },
  { nombrePartido: "Juntos por el Cambio", coincide: (n) => n.includes("JUNTOS POR EL CAMBIO") },
  { nombrePartido: "Hacemos por Nuestro País", coincide: (n) => n.includes("HACEMOS POR NUESTRO PAIS") },
  {
    nombrePartido: "Frente de Izquierda y de Trabajadores - Unidad",
    coincide: (n) => {
      const i = n.indexOf("IZQUIERDA");
      const t = n.indexOf("TRABAJADORES");
      return i !== -1 && t !== -1 && i < t;
    },
  },
  { nombrePartido: "Coalición Cívica", coincide: (n) => n.includes("COALICION CIVICA") },
  {
    nombrePartido: "Propuesta Republicana",
    coincide: (n) => n.includes("PROPUESTA REPUBLICANA") || n.includes("CAMBIEMOS") || n === "VAMOS JUNTOS",
  },
  { nombrePartido: "Unión Cívica Radical", coincide: (n) => n.includes("UNION CIVICA RADICAL") },
  {
    nombrePartido: "Partido Justicialista",
    coincide: (n) =>
      n === "PARTIDO JUSTICIALISTA" ||
      n.startsWith("PARTIDO JUSTICIALISTA ") ||
      n === "FRENTE JUSTICIALISTA" ||
      (n.startsWith("FRENTE JUSTICIALISTA ") && n !== "FRENTE JUSTICIALISTA UNION Y LIBERTAD") ||
      n.startsWith("FUERZA JUSTICIALISTA") ||
      n === "FRENTE TODOS",
  },
];

export function resolverPartidoPorAgrupacion(agrupacion: string): string | null {
  const normalizada = normalizarNombre(agrupacion);
  return REGLAS.find((r) => r.coincide(normalizada))?.nombrePartido ?? null;
}

const ORDEN_CARGO = [
  "PRESIDENTE Y VICEPRESIDENTE",
  "SENADORES NACIONALES",
  "DIPUTADOS NACIONALES",
  "PARLAMENTARIOS DEL MERCOSUR",
];
const ORDEN_SUBCATEGORIA = ["PRESIDENTE", "TITULAR", "TITULARES", "VICEPRESIDENTE", "SUPLENTE", "SUPLENTES"];

export function compararCandidaturas(
  a: { anio: number; cargo: string; distrito: string; posicion: number | null; subcategoria: string },
  b: { anio: number; cargo: string; distrito: string; posicion: number | null; subcategoria: string },
): number {
  if (a.anio !== b.anio) return b.anio - a.anio;
  const cargoDiff = ORDEN_CARGO.indexOf(a.cargo) - ORDEN_CARGO.indexOf(b.cargo);
  if (cargoDiff !== 0) return cargoDiff;
  const distritoDiff = a.distrito.localeCompare(b.distrito);
  if (distritoDiff !== 0) return distritoDiff;
  const subcategoriaDiff = ORDEN_SUBCATEGORIA.indexOf(a.subcategoria) - ORDEN_SUBCATEGORIA.indexOf(b.subcategoria);
  if (subcategoriaDiff !== 0) return subcategoriaDiff;
  if (a.posicion === null && b.posicion === null) return 0;
  if (a.posicion === null) return 1;
  if (b.posicion === null) return -1;
  return a.posicion - b.posicion;
}

export function esPartidoReconocido(nombre: string): boolean {
  return REGLAS.some((r) => r.nombrePartido === nombre);
}

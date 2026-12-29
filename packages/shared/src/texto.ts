const PARTICULAS = new Set("de del la las los y e o por para el en al a hacia con un una".split(" "));
const SIGLAS = new Set("PRO UCR ARI PTS MAS MST GEN MID RIO UNEN PJ FIT FRAL FORJA".split(" "));

export const sinTildes = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();

const CON_TILDE = new Map(
  (
    "Unión Cívica Cívico Demócrata Democrático Democrática Política Político Córdoba Tucumán Neuquén Ríos República " +
    "Autónoma Económico Económica Ecológico Patriótico Básico Básica Jurídico Jurídica " +
    "María José Jesús Ángel Ángela Mónica Verónica Sebastián Martín Agustín Joaquín Ramón Raúl Rubén Héctor Víctor " +
    "César Andrés Adrián Fabián Germán Hernán Iván Julián Damián Gastón Simón Nicolás Tomás Matías Elías Jeremías " +
    "Tobías Lucía Sofía Rocío Inés Belén Luján Bárbara Álvaro Darío Moisés Noemí Saúl Benjamín Valentín Fermín " +
    "Cristóbal Aníbal Pía Máximo Jerónimo Gerónimo Analía Rosalía Félix León Efraín Zacarías Isaías " +
    "Fernández González Rodríguez Gómez López Martínez Pérez Sánchez Díaz García Ramírez Álvarez Jiménez Giménez " +
    "Gutiérrez Suárez Vázquez Vásquez Domínguez Hernández Núñez Méndez Benítez Ibáñez Márquez Velázquez Chávez Báez " +
    "Páez Peláez Cáceres Cárdenas Ordóñez Yáñez Galván Roldán Farías Macías Durán Beltrán Marín Alarcón Calderón " +
    "Falcón Pavón Sáenz Juárez Bermúdez Narváez Alfonsín Rúa"
  )
    .split(" ")
    .map((p) => [p.toLowerCase().replace(/[áéíóú]/g, (v) => "aeiou"["áéíóú".indexOf(v)]), p.toLowerCase()]),
);
const FINAL_CON_TILDE = /(c|s)ion$/i;

export function conTildes(texto: string): string {
  if (/[áéíóú]/i.test(texto)) return texto;
  return texto.replace(/\p{L}+/gu, (palabra) => {
    const correcta =
      CON_TILDE.get(palabra.toLowerCase()) ??
      (FINAL_CON_TILDE.test(palabra) ? palabra.toLowerCase().replace(/ion$/, "ión") : null);
    if (!correcta) return palabra;
    return [...correcta]
      .map((letra, i) => (palabra[i] === palabra[i].toUpperCase() ? letra.toUpperCase() : letra))
      .join("");
  });
}

export function tituloDesdeMayusculas(original: string): string {
  const texto = conTildes(original);
  if (texto !== texto.toUpperCase()) return texto;
  let primera = true;
  return texto.replace(/\p{L}+/gu, (palabra, posicion: number) => {
    const minuscula = palabra.toLowerCase();
    const particula = !primera && PARTICULAS.has(minuscula) && texto[posicion + palabra.length] !== ".";
    primera = false;
    if (SIGLAS.has(palabra) || (palabra === "UNA" && texto.endsWith(" UNA"))) return palabra;
    return particula ? minuscula : palabra[0] + minuscula.slice(1);
  });
}

function separarApellido(nombreCompleto: string): [string, string] | null {
  const conComa = nombreCompleto.match(/^([^,]+),\s*(.+)$/);
  if (conComa) return [conComa[1], conComa[2]];
  const palabras = nombreCompleto.trim().split(/\s+/);
  const ultima = palabras.map((p) => /^\p{Lu}[\p{Lu}'’.-]*\p{Lu}$/u.test(p)).lastIndexOf(true);
  if (ultima < 0 || ultima === palabras.length - 1) return null;
  return [palabras.slice(0, ultima + 1).join(" "), palabras.slice(ultima + 1).join(" ")];
}

export function nombreLegible(nombreCompleto: string): string {
  const texto = conTildes(nombreCompleto);
  const partes = separarApellido(texto);
  if (!partes) return tituloDesdeMayusculas(texto);
  const [apellido, nombre] = partes.map((p) => p.trim());
  const titulo = tituloDesdeMayusculas(texto.includes(",") ? apellido : apellido.toUpperCase());
  const ap = titulo.replace(/^De (la|los|las) /, "de $1 ");
  return `${tituloDesdeMayusculas(nombre)} ${ap}`;
}

const PROVINCIAS = [
  "Buenos Aires",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
];

export const PROVINCIAS_PERFIL = ["Ciudad de Buenos Aires", ...PROVINCIAS, "Vivo en el exterior"];

export function nombreDistrito(distrito: string): string {
  const d = sinTildes(distrito);
  if (/^(CAPITAL FEDERAL|C\.A\.B\.A\.|CIUDAD (AUTONOMA )?DE BUENOS AIRES)$/.test(d)) return "Ciudad de Buenos Aires";
  if (d === "S DEL ESTERO") return "Santiago del Estero";
  if (/^(T|TIERRA) DEL FUEGO/.test(d)) return "Tierra del Fuego";
  return PROVINCIAS.find((p) => sinTildes(p) === d) ?? tituloDesdeMayusculas(distrito);
}

export function colorDeTextoSobre(hex: string | null): string {
  if (!hex) return "#ffffff";
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? "#1c1c28" : "#ffffff";
}

export const AVISO_VOTACION_SIN_CONFIRMAR = "Sin confirmar: no pudimos asegurar que esta votación sea la de esta ley.";

export const leyesVotadas = (leyes: { numeroNorma: string; votacionConfirmada: boolean }[]) =>
  `Ley ${leyes.map((l) => l.numeroNorma + (l.votacionConfirmada ? "" : " (sin confirmar)")).join(", ")}`;

const SIN_SIGNIFICADO = new Set(
  "LEY LEYES DE DEL LA EL LOS LAS Y E O A EN PARA SOBRE QUE CON POR UN UNA AL".split(" "),
);

const sinTildeAguda = (t: string) => t.toUpperCase().replace(/[ÁÉÍÓÚÜ]/g, (v) => "AEIOUU"["ÁÉÍÓÚÜ".indexOf(v)]);

export function palabrasBuscadas(query: string): string[] {
  return (
    sinTildeAguda(query)
      .replace(/(\d)\.(?=\d)/g, "$1")
      .match(/[\p{L}\d]+/gu) ?? []
  ).filter((p) => !SIN_SIGNIFICADO.has(p));
}

export function coincide(texto: string, palabras: string[]): boolean {
  const delTexto = sinTildeAguda(texto).match(/[\p{L}\d]+/gu) ?? [];
  return palabras.every((p) => delTexto.some((t) => t.startsWith(p)));
}

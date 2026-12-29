import { nombreLegible, sinTildes, tituloDesdeMayusculas } from "./texto";
import type { Legislador, VotoDeLegisladorEnActa, VotoValor } from "./types";

export interface AsientoHemiciclo {
  id: string;
  color: string;
  tooltip: string;
}

export interface GrupoLeyendaHemiciclo {
  color: string;
  etiqueta: string;
  cantidad: number;
}

export interface AsientoPos {
  x: number;
  y: number;
}

const RADIO_INTERNO = 60;
const ESPACIO_ENTRE_FILAS = 20;
const ESPACIO_ENTRE_PUNTOS = 18;

export const RADIO_PUNTO = 5;

export function calcularAsientos(total: number): AsientoPos[] {
  if (total <= 0) return [];

  const capacidadFila = (radio: number) => Math.floor((Math.PI * radio) / ESPACIO_ENTRE_PUNTOS) + 1;

  const filas: { radio: number; capacidad: number }[] = [];
  let acumulado = 0;
  let r = 0;
  while (acumulado < total) {
    const radio = RADIO_INTERNO + r * ESPACIO_ENTRE_FILAS;
    const capacidad = capacidadFila(radio);
    filas.push({ radio, capacidad });
    acumulado += capacidad;
    r++;
  }

  const asientosPorFila = filas.map((f) => Math.round((f.capacidad / acumulado) * total));
  let diferencia = total - asientosPorFila.reduce((a, b) => a + b, 0);
  for (let i = asientosPorFila.length - 1; diferencia !== 0 && i >= 0; i--) {
    const ajuste = diferencia > 0 ? 1 : -1;
    asientosPorFila[i] += ajuste;
    diferencia -= ajuste;
  }

  const puntos: { angulo: number; radio: number }[] = [];
  filas.forEach((f, i) => {
    const n = asientosPorFila[i];
    if (n <= 0) return;
    for (let j = 0; j < n; j++) {
      const angulo = n === 1 ? Math.PI / 2 : Math.PI - (j / (n - 1)) * Math.PI;
      puntos.push({ angulo, radio: f.radio });
    }
  });
  puntos.sort((a, b) => a.angulo - b.angulo);

  return puntos.map((p) => ({
    x: Math.cos(p.angulo) * p.radio,
    y: -Math.sin(p.angulo) * p.radio,
  }));
}

export function cajaHemiciclo(posiciones: AsientoPos[]): { minX: number; minY: number; ancho: number; alto: number } {
  const radioMax = posiciones.reduce((max, p) => Math.max(max, Math.hypot(p.x, p.y)), 0);
  const pad = RADIO_PUNTO + 4;
  return { minX: -radioMax - pad, minY: -radioMax - pad, ancho: 2 * (radioMax + pad), alto: radioMax + 2 * pad };
}

export const ETIQUETA_VOTO: Record<VotoValor, string> = {
  AFIRMATIVO: "Afirmativo",
  NEGATIVO: "Negativo",
  ABSTENCION: "Abstención",
  AUSENTE: "Ausente",
};

export const ABREVIATURA_VOTO: Record<VotoValor, string> = {
  AFIRMATIVO: "A",
  NEGATIVO: "N",
  ABSTENCION: "Ab",
  AUSENTE: "Au",
};

export const ORDEN_VOTOS: VotoValor[] = ["AFIRMATIVO", "NEGATIVO", "ABSTENCION", "AUSENTE"];

export function presentismo(conteo: Record<VotoValor, number>) {
  const presentes = conteo.AFIRMATIVO + conteo.NEGATIVO + conteo.ABSTENCION;
  const total = presentes + conteo.AUSENTE;
  return { presentes, total, porcentaje: total > 0 ? Math.round((presentes / total) * 100) : null };
}

export interface TarjetaDeVotos {
  clase: "presentismo" | "favor" | "contra" | "abstencion";
  titulo: string;
  valor: string;
  detalle: string;
}

export function tarjetasDeVotos(conteo: Record<VotoValor, number>, anual = false): TarjetaDeVotos[] {
  const { presentes, total, porcentaje } = presentismo(conteo);
  if (porcentaje === null) return [];
  const votos = (clase: TarjetaDeVotos["clase"], titulo: string, n: number) => ({
    clase,
    titulo,
    valor: n.toLocaleString("es-AR"),
    detalle: presentes > 0 ? `${Math.round((n / presentes) * 100)}% de ${anual ? "los votos" : "los presentes"}` : "",
  });
  return [
    {
      clase: "presentismo",
      titulo: anual ? "Presentismo promedio" : "Presentismo",
      valor: `${porcentaje}%`,
      detalle: anual ? "de las bancas en cada votación" : `${presentes} de ${total} presentes`,
    },
    votos("favor", "A favor", conteo.AFIRMATIVO),
    votos("contra", "En contra", conteo.NEGATIVO),
    ...(conteo.ABSTENCION > 0 ? [votos("abstencion", "Abstenciones", conteo.ABSTENCION)] : []),
  ];
}

export interface DesgloseBloque {
  bloque: string;
  total: number;
  conteo: Record<VotoValor, number>;
}

export function agruparVotosPorBloque(votos: VotoDeLegisladorEnActa[]): [string, VotoDeLegisladorEnActa[]][] {
  const porBloque = new Map<string, VotoDeLegisladorEnActa[]>();
  for (const v of votos) {
    const clave = v.bloqueAlVotar ?? "Sin bloque";
    if (!porBloque.has(clave)) porBloque.set(clave, []);
    porBloque.get(clave)!.push(v);
  }
  return [...porBloque.entries()].sort((a, b) => b[1].length - a[1].length);
}

export function armarVistaPorVoto(
  votos: VotoDeLegisladorEnActa[],
  colorVoto: Record<VotoValor, string>,
): {
  asientos: AsientoHemiciclo[];
  leyenda: GrupoLeyendaHemiciclo[];
  desglosePorBloque: DesgloseBloque[];
} {
  const bloquesOrdenados = agruparVotosPorBloque(votos);

  const gruposAsientos: AsientoHemiciclo[][] = [];
  const desglosePorBloque: DesgloseBloque[] = [];

  for (const [bloque, miembros] of bloquesOrdenados) {
    const ordenados = [...miembros].sort((a, b) => ORDEN_VOTOS.indexOf(a.voto) - ORDEN_VOTOS.indexOf(b.voto));
    gruposAsientos.push(
      ordenados.map((v) => ({
        id: v.legisladorId,
        color: colorVoto[v.voto],
        tooltip: `${nombreLegible(v.nombreCompleto)} — ${ETIQUETA_VOTO[v.voto]} (${tituloDesdeMayusculas(bloque)})`,
      })),
    );

    const conteo: Record<VotoValor, number> = { AFIRMATIVO: 0, NEGATIVO: 0, ABSTENCION: 0, AUSENTE: 0 };
    for (const v of miembros) conteo[v.voto]++;
    desglosePorBloque.push({ bloque, total: miembros.length, conteo });
  }

  const leyenda: GrupoLeyendaHemiciclo[] = ORDEN_VOTOS.filter((v) => votos.some((x) => x.voto === v)).map((v) => ({
    color: colorVoto[v],
    etiqueta: ETIQUETA_VOTO[v],
    cantidad: votos.filter((x) => x.voto === v).length,
  }));

  return { asientos: gruposAsientos.flat(), leyenda, desglosePorBloque };
}

const COLORES_DE_BLOQUE: [RegExp, string][] = [
  [/LIBERTAD AVANZA/, "#7C3AED"],
  [
    /UNION POR LA PATRIA|FRENTE DE TODOS|FRENTE PARA LA VICTORIA|FUERZA PATRIA|UNIDAD CIUDADANA|NACIONAL Y POPULAR/,
    "#38BDF8",
  ],
  [/JUSTICIALISTA/, "#0038A8"],
  [/COALICION CIVICA/, "#F97316"],
  [/CIVICA RADICAL/, "#DC2626"],
  [/IZQUIERDA|PARTIDO OBRERO/, "#881337"],
  [/(^|\s)PRO($|\s)|PROPUESTA REPUBLICANA/, "#FFD200"],
  [/PROVINCIAS UNIDAS/, "#0F766E"],
  [/ARGENTINA FEDERAL|FEDERAL UNIDOS/, "#A16207"],
  [/CONVICCION FEDERAL|CONSENSO FEDERAL/, "#DB2777"],
];

export function colorDeBloque(bloque: string): string | null {
  const nombre = sinTildes(bloque);
  return COLORES_DE_BLOQUE.find(([patron]) => patron.test(nombre))?.[1] ?? null;
}

type Integrante = Pick<Legislador, "id" | "nombreCompleto" | "bloqueActual">;

export function armarVistaPorPartido(
  legisladores: Integrante[],
  colorOtros: string,
): { asientos: AsientoHemiciclo[]; leyenda: GrupoLeyendaHemiciclo[] } {
  const porBloque = new Map<string, Integrante[]>();
  for (const l of legisladores) {
    const clave = l.bloqueActual ?? "Sin bloque";
    if (!porBloque.has(clave)) porBloque.set(clave, []);
    porBloque.get(clave)!.push(l);
  }
  const grupos = [...porBloque.entries()].sort((a, b) => b[1].length - a[1].length);
  const conColor = grupos.filter(([bloque]) => colorDeBloque(bloque));
  const resto = grupos.filter(([bloque]) => !colorDeBloque(bloque));

  const asiento = (l: Integrante, color: string): AsientoHemiciclo => ({
    id: l.id,
    color,
    tooltip: `${nombreLegible(l.nombreCompleto)} — ${tituloDesdeMayusculas(l.bloqueActual ?? "Sin bloque")}`,
  });
  const leyenda = conColor.map(([bloque, miembros]) => ({
    color: colorDeBloque(bloque)!,
    etiqueta: tituloDesdeMayusculas(bloque),
    cantidad: miembros.length,
  }));
  const miembrosResto = resto.flatMap(([, m]) => m);
  if (resto.length > 0) {
    leyenda.push({
      color: colorOtros,
      etiqueta: resto.length === 1 ? tituloDesdeMayusculas(resto[0][0]) : `Otros (${resto.length} bloques)`,
      cantidad: miembrosResto.length,
    });
  }
  return {
    asientos: [
      ...conColor.flatMap(([bloque, miembros]) => miembros.map((l) => asiento(l, colorDeBloque(bloque)!))),
      ...miembrosResto.map((l) => asiento(l, colorOtros)),
    ],
    leyenda,
  };
}

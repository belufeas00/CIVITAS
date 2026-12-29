import { readFileSync } from "fs";
import { join } from "path";
import { Legislador } from "@prisma/client";
import { calcularAsientos, presentismo } from "@civitas/shared";
import { armarHistorialBloques } from "./legislatura.mapper";
import { calcularCambiosLegislador, distritosCoinciden, normalizarNombre } from "./texto.util";
import { parsearDetalleActa } from "./importar-votaciones-senado.lib";

describe("normalizarNombre / distritosCoinciden", () => {
  it("normaliza acentos, espacios y mayúsculas", () => {
    expect(normalizarNombre("  Suárez,   Rodolfo  Alejandro ")).toBe("SUAREZ, RODOLFO ALEJANDRO");
  });

  it("reconoce los alias de CABA y no confunde provincias distintas", () => {
    expect(distritosCoinciden("C.A.B.A.", "Ciudad Autónoma de Buenos Aires")).toBe(true);
    expect(distritosCoinciden("Capital Federal", "CABA")).toBe(true);
    expect(distritosCoinciden("Córdoba", "Santa Fe")).toBe(false);
    expect(distritosCoinciden(null, "Santa Fe")).toBe(true);
  });
});

describe("calcularCambiosLegislador", () => {
  const existente = {
    camara: "SENADO",
    bloqueActual: "BLOQUE A",
    distrito: "SALTA",
    bloqueActualDesde: new Date("2024-01-01"),
    personaIdOrigen: "1",
    mandatoHasta: new Date("2029-12-09"),
    partidoOAlianza: "ALIANZA X",
  } as Legislador;
  const base = {
    camara: "SENADO" as const,
    nombreCompleto: "X",
    nombreNormalizado: "X",
    bloque: "BLOQUE A",
    distrito: "SALTA",
    personaId: "1",
    fechaVoto: new Date("2024-01-01"),
  };

  it("no propone nada si ya está al día", () => {
    expect(calcularCambiosLegislador(existente, base)).toEqual({});
  });

  it("un dato más nuevo actualiza el bloque vigente", () => {
    const cambios = calcularCambiosLegislador(existente, {
      ...base,
      bloque: "BLOQUE B",
      fechaVoto: new Date("2025-01-01"),
    });
    expect(cambios).toMatchObject({ bloqueActual: "BLOQUE B" });
  });

  it("un dato más viejo nunca pisa el bloque vigente", () => {
    const cambios = calcularCambiosLegislador(existente, {
      ...base,
      bloque: "BLOQUE VIEJO",
      fechaVoto: new Date("2010-01-01"),
    });
    expect(cambios).not.toHaveProperty("bloqueActual");
  });

  it("detecta cambio de fin de mandato, y `undefined` no toca el campo", () => {
    expect(calcularCambiosLegislador(existente, { ...base, mandatoHasta: new Date("2027-12-09") })).toHaveProperty(
      "mandatoHasta",
    );
    expect(calcularCambiosLegislador(existente, { ...base, mandatoHasta: undefined })).not.toHaveProperty(
      "mandatoHasta",
    );
  });
});

describe("armarHistorialBloques", () => {
  it("agrupa tramos continuos y separa la vuelta a un bloque anterior", () => {
    const d = (s: string) => new Date(`${s}T00:00:00Z`);
    const periodos = armarHistorialBloques([
      { fecha: d("2020-01-01"), bloque: "A" },
      { fecha: d("2020-02-01"), bloque: "A" },
      { fecha: d("2021-01-01"), bloque: "B" },
      { fecha: d("2022-01-01"), bloque: "A" },
      { fecha: d("2022-02-01"), bloque: null },
    ]);
    expect(periodos.map((p) => [p.bloque, p.votos])).toEqual([
      ["A", 2],
      ["B", 1],
      ["A", 1],
      ["Sin bloque", 1],
    ]);
    expect(periodos[0].hasta).toBe("2020-02-01T00:00:00.000Z");
  });
});

describe("calcularAsientos (hemiciclo, @civitas/shared)", () => {
  it.each([1, 72, 257, 329])("genera exactamente %i bancas, todas en el semicírculo superior", (total) => {
    const asientos = calcularAsientos(total);
    expect(asientos).toHaveLength(total);
    expect(asientos.every((a) => a.y <= 1e-9)).toBe(true);
  });

  it("las ordena por ángulo creciente (de derecha a izquierda), no por fila", () => {
    const asientos = calcularAsientos(72);
    const angulos = asientos.map((a) => Math.atan2(-a.y, a.x));
    expect(angulos.every((a, i) => i === 0 || a >= angulos[i - 1] - 1e-9)).toBe(true);
  });

  it("devuelve vacío para 0 bancas", () => {
    expect(calcularAsientos(0)).toEqual([]);
  });
});

describe("presentismo (@civitas/shared)", () => {
  it("cuenta como presente a quien se abstuvo", () => {
    const conteo = { AFIRMATIVO: 40, NEGATIVO: 15, ABSTENCION: 5, AUSENTE: 12 };
    expect(presentismo(conteo)).toEqual({ presentes: 60, total: 72, porcentaje: 83 });
  });

  it("sin votos no inventa un porcentaje", () => {
    expect(presentismo({ AFIRMATIVO: 0, NEGATIVO: 0, ABSTENCION: 0, AUSENTE: 0 }).porcentaje).toBeNull();
  });
});

describe("parsearDetalleActa (Senado, HTML real del acta 2807)", () => {
  const html = readFileSync(join(__dirname, "../../test/fixtures/senado-acta-2807.html"), "utf8");
  const acta = parsearDetalleActa(html)!;

  it("extrae fecha, título y resultado", () => {
    expect(acta).not.toBeNull();
    expect(acta.fecha.getFullYear()).toBe(2026);
    expect(acta.fecha.getMonth()).toBe(8);
    expect(acta.fecha.getDate()).toBe(17);
    expect(acta.titulo).toMatch(/Traspaso de la Justicia Nacional/);
    expect(acta.resultado).toBe("AFIRMATIVO");
  });

  it("los contadores salen de los votos individuales y suman la banca completa (72)", () => {
    expect(acta.filas).toHaveLength(72);
    expect(acta.votosAfirmativos + acta.votosNegativos + acta.abstenciones + acta.ausentes).toBe(72);
    expect(new Set(acta.filas.map((f) => f.nombre)).size).toBe(72);
  });

  it("cada fila trae nombre, bloque, provincia y voto", () => {
    for (const f of acta.filas) {
      expect(f.nombre).not.toBe("");
      expect(f.voto).not.toBe("");
    }
    expect(acta.filas.some((f) => f.personaId !== null)).toBe(true);
  });
});

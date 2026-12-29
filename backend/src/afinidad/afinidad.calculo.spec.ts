import { calcularAfinidadPorTema, RespuestaParaCalculo } from "./afinidad.calculo";

const r = (preguntaId: string, valor: number, temaId = "eco"): RespuestaParaCalculo => ({
  preguntaId,
  valor,
  temaId,
  temaNombre: temaId === "eco" ? "Economía" : "Salud",
});

describe("calcularAfinidadPorTema", () => {
  it("da 100% cuando todas las respuestas coinciden con la postura del partido", () => {
    const res = calcularAfinidadPorTema(
      [r("p1", 2), r("p2", -1)],
      new Map([
        ["p1", 2],
        ["p2", -1],
      ]),
    );
    expect(res.get("eco")?.porcentaje).toBeCloseTo(100);
  });

  it("da 0% en el extremo opuesto de la escala (-2 vs +2)", () => {
    const res = calcularAfinidadPorTema([r("p1", -2)], new Map([["p1", 2]]));
    expect(res.get("eco")?.porcentaje).toBeCloseTo(0);
  });

  it("usa RMS (penaliza más una gran diferencia que varias chicas)", () => {
    const res = calcularAfinidadPorTema(
      [r("p1", 2), r("p2", -2)],
      new Map([
        ["p1", 2],
        ["p2", 2],
      ]),
    );
    expect(res.get("eco")?.porcentaje).toBeCloseTo((1 - Math.sqrt(0.5)) * 100);
  });

  it("calcula cada tema por separado, sin combinarlos", () => {
    const res = calcularAfinidadPorTema(
      [r("p1", 2, "eco"), r("p2", -2, "salud")],
      new Map([
        ["p1", 2],
        ["p2", 2],
      ]),
    );
    expect(res.get("eco")?.porcentaje).toBeCloseTo(100);
    expect(res.get("salud")?.porcentaje).toBeCloseTo(0);
    expect(res.get("salud")?.temaNombre).toBe("Salud");
  });

  it("ignora preguntas sin postura del partido y omite temas sin nada comparable", () => {
    const res = calcularAfinidadPorTema([r("p1", 2, "eco"), r("sin-postura", -2, "salud")], new Map([["p1", 2]]));
    expect(res.has("salud")).toBe(false);
    expect(res.get("eco")?.porcentaje).toBeCloseTo(100);
  });
});
